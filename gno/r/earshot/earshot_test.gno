package earshot_test

import (
	"chain"
	"chain/banker"
	"strconv"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"

	"gno.land/r/earshot/earshot"
)

var realmAddr = chain.PackageAddress("gno.land/r/earshot/earshot")

func ugnot(n int64) chain.Coins { return chain.NewCoins(chain.NewCoin("ugnot", n)) }

func withGnot(n int64) {
	testing.SetOriginSend(ugnot(n))
	testing.IssueCoins(realmAddr, ugnot(n))
}

func refused(t *testing.T, code string, fn func()) {
	t.Helper()
	r := revive(fn)
	if r == nil {
		t.Fatalf("expected %s, got no refusal", code)
	}
	if s, ok := r.(string); !ok || s != code {
		t.Fatalf("expected %s, got %v", code, r)
	}
}

func balance(a address) int64 {
	b := banker.NewReadonlyBanker()
	return b.GetCoins(a).AmountOf("ugnot")
}

func TestHappyPathsAndRefusals(cur realm, t *testing.T) {
	ada := testutils.TestAddress("ada")
	mum := testutils.TestAddress("mum")
	scam := testutils.TestAddress("scam")

	testing.SetRealm(testing.NewUserRealm(ada))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Mum", mum)
	earshot.AddContact(cross(cur), "Support", scam)
	refused(t, "NAME_TAKEN", func() { earshot.AddContact(cross(cur), " mum ", mum) })
	refused(t, "BAD_NAME", func() { earshot.AddContact(cross(cur), "", mum) })
	refused(t, "BAD_NAME", func() { earshot.AddContact(cross(cur), strings.Repeat("a", 31), mum) })
	refused(t, "BAD_NAME", func() { earshot.AddContact(cross(cur), "## evil", mum) })
	refused(t, "BAD_ADDRESS", func() { earshot.AddContact(cross(cur), "nobody", address("g1nope")) })

	withGnot(5_000_000)
	refused(t, "NEW_CONTACT_WAIT", func() { earshot.Send(cross(cur), "support") })
	refused(t, "UNKNOWN_CONTACT", func() { earshot.Send(cross(cur), "bob") })

	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(ada))
	testing.SetOriginSend(chain.Coins{})
	refused(t, "NO_AMOUNT", func() { earshot.Send(cross(cur), "mum") })
	before := balance(mum)
	withGnot(5_000_000)
	earshot.Send(cross(cur), "MUM")
	if got := balance(mum) - before; got != 5_000_000 {
		t.Fatalf("mum received %d ugnot, want 5000000", got)
	}

	testing.SetRealm(testing.NewUserRealm(mum))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Ada", ada)
	refused(t, "UNKNOWN_CONTACT", func() { earshot.Ask(cross(cur), "nobody", 1, "x") })
	refused(t, "BAD_AMOUNT", func() { earshot.Ask(cross(cur), "ada", 0, "x") })
	id := earshot.Ask(cross(cur), "ada", 2_500_000, "groceries")

	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(ada))
	testing.SetOriginSend(chain.Coins{})
	refused(t, "NO_REQUEST", func() { earshot.PayRequest(cross(cur), 999, "mum") })
	withGnot(9_000_000)
	refused(t, "WRONG_AMOUNT", func() { earshot.PayRequest(cross(cur), id, "mum") })
	withGnot(2_500_000)
	refused(t, "NAME_DOES_NOT_MATCH_ASKER", func() { earshot.PayRequest(cross(cur), id, "support") })
	before = balance(mum)
	earshot.PayRequest(cross(cur), id, "mum")
	if got := balance(mum) - before; got != 2_500_000 {
		t.Fatalf("mum received %d ugnot, want 2500000", got)
	}
	if earshot.OpenRequests(ada) != "" {
		t.Fatal("a paid request must leave the open list")
	}
	withGnot(2_500_000)
	refused(t, "NOT_YOURS_OR_PAID", func() { earshot.PayRequest(cross(cur), id, "mum") })

	testing.SetOriginSend(chain.Coins{})
	earshot.RemoveContact(cross(cur), "support")
	refused(t, "UNKNOWN_CONTACT", func() { earshot.RemoveContact(cross(cur), "support") })
	withGnot(1_000_000)
	refused(t, "UNKNOWN_CONTACT", func() { earshot.Send(cross(cur), "support") })
}

func TestRenderExactText(cur realm, t *testing.T) {
	kim := testutils.TestAddress("kim")
	lee := testutils.TestAddress("lee")

	testing.SetRealm(testing.NewUserRealm(kim))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Lee", lee)
	testing.SetRealm(testing.NewUserRealm(lee))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Kim", kim)
	earshot.Ask(cross(cur), "kim", 2_500_000, "groceries")

	got := earshot.Render(kim.String())
	want := "# Earshot\n\n" +
		"You have 1 contact.\n\n" +
		"1 request is waiting for you.\n\n" +
		"Request 2: lee asks for 2 point 5 GNOT for groceries.\n\n" +
		"## Latest\n\n" +
		"Lee asks you for 2 point 5 GNOT for groceries. Request 2.\n\n" +
		"You saved lee as a new contact. You can pay lee after a short wait.\n\n"
	if got != want {
		t.Fatalf("earshot.Render(kim) =\n%q\nwant\n%q", got, want)
	}
	if strings.Contains(got, "|") || strings.Contains(got, kim.String()) {
		t.Fatal("page must have no tables and no full addresses")
	}
	if earshot.Render("not-an-address") != "# Earshot\n\nThat is not a Gno address.\n" {
		t.Fatal("bad address page")
	}
	if earshot.Render(testutils.TestAddress("nobody").String()) != "# Earshot\n\nNothing here yet.\n" {
		t.Fatal("empty page")
	}
	intro := earshot.Render("")
	if !strings.Contains(intro, "Earshot is a Gno wallet you can talk to.") || !strings.Contains(intro, "people have used Earshot so far.") {
		t.Fatalf("intro page wrong: %q", intro)
	}
}

func TestStrangerAskShowsAddressEnding(cur realm, t *testing.T) {
	pat := testutils.TestAddress("pat")
	sam := testutils.TestAddress("sam")
	testing.SetRealm(testing.NewUserRealm(pat))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Sam", sam)
	earshot.Ask(cross(cur), "sam", 1_230_000, "")
	p := pat.String()
	page := earshot.Render(sam.String())
	want := "Address ending " + p[len(p)-4:] + " asks you for 1 point 23 GNOT."
	if !strings.Contains(page, want) {
		t.Fatalf("page %q missing %q", page, want)
	}
}

func TestDirectCallGuard(cur realm, t *testing.T) {
	eve := testutils.TestAddress("eve")
	vic := testutils.TestAddress("vic")
	testing.SetRealm(testing.NewUserRealm(eve))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "Vic", vic)
	testing.SkipHeights(earshot.NewContactWait)

	testing.SetRealm(testing.NewCodeRealm("gno.land/r/test/attacker"))
	testing.SetOriginCaller(eve)
	withGnot(1_000_000)
	uassert.AbortsWithMessage(t, cur, "USER_CALLS_ONLY", func(cur realm) {
		earshot.Send(cross(cur), "vic")
	})
	uassert.AbortsWithMessage(t, cur, "USER_CALLS_ONLY", func(cur realm) {
		earshot.PayRequest(cross(cur), 1, "vic")
	})
}

func TestThreeUsersOwnData(cur realm, t *testing.T) {
	ann := testutils.TestAddress("ann")
	mom := testutils.TestAddress("mom")
	bob := testutils.TestAddress("bob")
	bobsMom := testutils.TestAddress("bobs-mom")

	testing.SetRealm(testing.NewUserRealm(ann))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "mom", mom)
	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "mom", bobsMom)
	earshot.AddContact(cross(cur), "ann", ann)

	if !strings.Contains(earshot.ContactList(ann), mom.String()) || strings.Contains(earshot.ContactList(ann), bobsMom.String()) {
		t.Fatal("ann's mom must be ann's own contact")
	}
	if !strings.Contains(earshot.ContactList(bob), bobsMom.String()) || strings.Contains(earshot.ContactList(bob), mom.String()) {
		t.Fatal("bob's mom must be bob's own contact")
	}

	testing.SetRealm(testing.NewUserRealm(mom))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "ann", ann)
	id := earshot.Ask(cross(cur), "ann", 1_000_000, "bus")
	if earshot.OpenRequests(bob) != "" {
		t.Fatal("bob must not see a request between ann and mom")
	}

	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{})
	withGnot(1_000_000)
	refused(t, "NOT_YOURS_OR_PAID", func() { earshot.PayRequest(cross(cur), id, "ann") })
	testing.SetOriginSend(chain.Coins{})
	refused(t, "UNKNOWN_CONTACT", func() { earshot.RemoveContact(cross(cur), "nobody") })

	testing.SetRealm(testing.NewUserRealm(ann))
	testing.SetOriginSend(chain.Coins{})
	if !strings.HasPrefix(earshot.OpenRequests(ann), strconv.Itoa(id)+"\t"+mom.String()+"\t1000000\tbus") {
		t.Fatalf("ann's open requests wrong: %q", earshot.OpenRequests(ann))
	}
}
