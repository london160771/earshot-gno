package gatetest

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/r/test/earshot"
)

func must(t *testing.T, fn func()) {
	if r := revive(fn); r == nil {
		t.Fatal("expected a refusal")
	} else {
		t.Log("refused as expected:", r)
	}
}

func ugnot(n int64) chain.Coins { return chain.NewCoins(chain.NewCoin("ugnot", n)) }

func TestEarshot(cur realm, t *testing.T) {
	ada := testutils.TestAddress("ada")
	mum := testutils.TestAddress("mum")
	scam := testutils.TestAddress("scam")
	realmAddr := chain.PackageAddress("gno.land/r/test/earshot")

	testing.SetRealm(testing.NewUserRealm(ada))
	earshot.AddContact(cross(cur), "Mum", mum)
	earshot.AddContact(cross(cur), "Support", scam) // a scammer talked her into saving this

	// Paying a brand-new contact is refused for a short while.
	testing.SetOriginSend(ugnot(5_000_000))
	must(t, func() { earshot.Send(cross(cur), "support") })
	must(t, func() { earshot.Send(cross(cur), "nobody") })

	testing.SkipHeights(earshot.NewContactWait)

	// Voice: "send 5 GNOT to mum". The coins come with the call; the realm forwards them.
	testing.IssueCoins(realmAddr, ugnot(5_000_000))
	testing.SetOriginSend(ugnot(5_000_000))
	earshot.Send(cross(cur), "MUM")

	// Mum asks Ada for 2.5 GNOT for groceries. Mum saves Ada first.
	testing.SetRealm(testing.NewUserRealm(mum))
	earshot.AddContact(cross(cur), "Ada", ada)
	id := earshot.Ask(cross(cur), "ada", 2_500_000, "groceries")

	// Ada pays it by request number; wrong amount and wrong name are refused.
	testing.SkipHeights(earshot.NewContactWait)
	testing.SetRealm(testing.NewUserRealm(ada))
	testing.SetOriginSend(ugnot(9_000_000))
	must(t, func() { earshot.PayRequest(cross(cur), id, "mum") })
	testing.SetOriginSend(ugnot(2_500_000))
	must(t, func() { earshot.PayRequest(cross(cur), id, "support") })
	testing.IssueCoins(realmAddr, ugnot(2_500_000))
	earshot.PayRequest(cross(cur), id, "mum")
	must(t, func() { earshot.PayRequest(cross(cur), id, "mum") }) // can't pay twice

	page := earshot.Render(ada.String())
	t.Log(page)
	if !strings.Contains(page, "You sent 2 point 50 GNOT to mum for groceries.") || !strings.Contains(page, "You sent 5 GNOT to mum.") {
		t.Fatal("page wrong")
	}
	t.Log(earshot.Render(mum.String()))
}
