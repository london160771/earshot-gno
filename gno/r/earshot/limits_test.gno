package earshot_test

import (
	"chain"
	"strconv"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"

	"gno.land/r/earshot/earshot"
)

func TestOneOpenRequestPerAsker(cur realm, t *testing.T) {
	gus := testutils.TestAddress("gus")
	hal := testutils.TestAddress("hal")
	testing.SetRealm(testing.NewUserRealm(gus))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "hal", hal)
	id := earshot.Ask(cross(cur), "hal", 1_000_000, "lunch")
	refused(t, "ALREADY_ASKED", func() { earshot.Ask(cross(cur), "hal", 2_000_000, "again") })

	testing.SetRealm(testing.NewUserRealm(hal))
	testing.SetOriginSend(chain.Coins{})
	refused(t, "NO_REQUEST", func() { earshot.DeclineRequest(cross(cur), id+1000) })
	earshot.DeclineRequest(cross(cur), id)
	if earshot.OpenRequests(hal) != "" {
		t.Fatal("a declined request must leave the open list")
	}
	refused(t, "NOT_YOURS_OR_PAID", func() { earshot.DeclineRequest(cross(cur), id) })
	earshot.AddContact(cross(cur), "gus", gus)
	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(hal))
	testing.SetOriginSend(chain.Coins{})
	withGnot(1_000_000)
	refused(t, "NOT_YOURS_OR_PAID", func() { earshot.PayRequest(cross(cur), id, "gus") })

	testing.SetRealm(testing.NewUserRealm(gus))
	testing.SetOriginSend(chain.Coins{})
	again := earshot.Ask(cross(cur), "hal", 2_000_000, "again")
	if !strings.HasPrefix(earshot.OpenRequests(hal), strconv.Itoa(again)+"\t") {
		t.Fatalf("gus can ask again after a decline: %q", earshot.OpenRequests(hal))
	}
	h := earshot.Render(gus.String())
	if !strings.Contains(h, "Hal declined your request "+strconv.Itoa(id)+".") {
		t.Fatalf("asker must hear the decline: %q", h)
	}
}

func TestOnlyThePersonAskedCanDecline(cur realm, t *testing.T) {
	ivy := testutils.TestAddress("ivy")
	jon := testutils.TestAddress("jon")
	testing.SetRealm(testing.NewUserRealm(ivy))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "jon", jon)
	id := earshot.Ask(cross(cur), "jon", 1_000_000, "")
	refused(t, "NOT_YOURS_OR_PAID", func() { earshot.DeclineRequest(cross(cur), id) })
	refused(t, "NO_REQUEST", func() { earshot.DeclineRequest(cross(cur), 0) })
	if earshot.OpenRequests(jon) == "" {
		t.Fatal("only the person asked can decline")
	}
}

func TestInboxIsCapped(cur realm, t *testing.T) {
	vip := testutils.TestAddress("vip")
	for i := 0; i < earshot.MaxOpenRequests; i++ {
		testing.SetRealm(testing.NewUserRealm(testutils.TestAddress("asker" + strconv.Itoa(i))))
		testing.SetOriginSend(chain.Coins{})
		earshot.AddContact(cross(cur), "vip", vip)
		earshot.Ask(cross(cur), "vip", 1, "")
	}
	late := testutils.TestAddress("late")
	testing.SetRealm(testing.NewUserRealm(late))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "vip", vip)
	refused(t, "INBOX_FULL", func() { earshot.Ask(cross(cur), "vip", 1, "") })
	if n := strings.Count(earshot.OpenRequests(vip), "\n"); n != earshot.MaxOpenRequests {
		t.Fatalf("vip has %d open requests, want %d", n, earshot.MaxOpenRequests)
	}

	testing.SetRealm(testing.NewUserRealm(vip))
	testing.SetOriginSend(chain.Coins{})
	first, _ := strconv.Atoi(strings.SplitN(earshot.OpenRequests(vip), "\t", 2)[0])
	earshot.DeclineRequest(cross(cur), first)
	testing.SetRealm(testing.NewUserRealm(late))
	testing.SetOriginSend(chain.Coins{})
	earshot.Ask(cross(cur), "vip", 1, "")
}

func TestStrayCoinsRefused(cur realm, t *testing.T) {
	kay := testutils.TestAddress("kay")
	lou := testutils.TestAddress("lou")
	testing.SetRealm(testing.NewUserRealm(kay))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "lou", lou)
	testing.SetRealm(testing.NewUserRealm(lou))
	testing.SetOriginSend(chain.Coins{})
	earshot.AddContact(cross(cur), "kay", kay)
	id := earshot.Ask(cross(cur), "kay", 1_000_000, "")

	testing.SetRealm(testing.NewUserRealm(kay))
	testing.SetOriginSend(chain.Coins{})
	withGnot(1)
	refused(t, "NO_GNOT_HERE", func() { earshot.AddContact(cross(cur), "max", testutils.TestAddress("max")) })
	refused(t, "NO_GNOT_HERE", func() { earshot.RemoveContact(cross(cur), "lou") })
	refused(t, "NO_GNOT_HERE", func() { earshot.Ask(cross(cur), "lou", 1, "") })
	refused(t, "NO_GNOT_HERE", func() { earshot.DeclineRequest(cross(cur), id) })

	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(kay))
	testing.SetOriginSend(chain.Coins{})
	odd := chain.NewCoins(chain.NewCoin("ugnot", 1_000_000), chain.NewCoin("foo", 5))
	testing.SetOriginSend(odd)
	testing.IssueCoins(realmAddr, odd)
	refused(t, "ONLY_UGNOT", func() { earshot.Send(cross(cur), "lou") })
	refused(t, "ONLY_UGNOT", func() { earshot.PayRequest(cross(cur), id, "lou") })
	withGnot(1_000_000)
	earshot.PayRequest(cross(cur), id, "lou")
}
