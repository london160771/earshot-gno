// Package earshot is a gate test for a voice-first wallet companion on Gno:
// spoken-name contacts, sends only to saved contacts after a waiting period,
// payment requests, and a page written as plain sentences for screen readers.
package earshot

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"chain/runtime/unsafe"
	"strconv"
	"strings"
)

const NewContactWait = 50 // blocks before a new contact can be paid (anti-scam pause)

type Contact struct {
	Name    string
	Addr    address
	AddedAt int64
}

type Request struct {
	ID     int
	From   address // who asks
	To     address // who should pay
	Amount int64
	Note   string
	Paid   bool
}

var (
	books    = map[address]map[string]*Contact{}
	requests []*Request
	history  = map[address][]string{}
)

func clean(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	if s == "" || len(s) > 30 {
		panic("BAD_NAME")
	}
	return s
}

func say(a address, line string) {
	history[a] = append(history[a], line)
}

// AddContact saves a spoken name for an address. It can't be paid until
// NewContactWait blocks pass, so a scammer can't be added and paid at once.
func AddContact(cur realm, name string, a address) {
	me := cur.Previous().Address()
	n := clean(name)
	if books[me] == nil {
		books[me] = map[string]*Contact{}
	}
	if _, ok := books[me][n]; ok {
		panic("NAME_TAKEN")
	}
	books[me][n] = &Contact{Name: n, Addr: a, AddedAt: runtime.ChainHeight()}
	say(me, "You saved "+n+" as a new contact. You can pay "+n+" after a short wait.")
}

func pay(cur realm, me address, n string, note string) int64 {
	c := books[me][clean(n)]
	if c == nil {
		panic("UNKNOWN_CONTACT")
	}
	if runtime.ChainHeight() < c.AddedAt+NewContactWait {
		panic("NEW_CONTACT_WAIT")
	}
	amt := int64(unsafe.OriginSend().AmountOf("ugnot"))
	if amt <= 0 {
		panic("NO_AMOUNT")
	}
	b := banker.NewBanker(banker.BankerTypeRealmSend, cur)
	b.SendCoins(cur.Address(), c.Addr, chain.Coins{{"ugnot", amt}})
	say(me, "You sent "+gnot(amt)+" to "+c.Name+note+".")
	say(c.Addr, "You received "+gnot(amt)+".")
	return amt
}

// Send forwards the GNOT sent with this call to a saved contact.
func Send(cur realm, name string) {
	pay(cur, cur.Previous().Address(), name, "")
}

// Ask creates a payment request to someone in your contacts.
func Ask(cur realm, name string, amount int64, note string) int {
	me := cur.Previous().Address()
	c := books[me][clean(name)]
	if c == nil {
		panic("UNKNOWN_CONTACT")
	}
	r := &Request{ID: len(requests) + 1, From: me, To: c.Addr, Amount: amount, Note: note}
	requests = append(requests, r)
	say(c.Addr, "A contact asks you for "+gnot(amount)+" for "+note+". Request "+strconv.Itoa(r.ID)+".")
	return r.ID
}

// PayRequest pays a request addressed to you. The asker must be in your
// contacts under the name you give, and the amount sent must match.
func PayRequest(cur realm, id int, name string) {
	me := cur.Previous().Address()
	if id < 1 || id > len(requests) {
		panic("NO_REQUEST")
	}
	r := requests[id-1]
	if r.To != me || r.Paid {
		panic("NOT_YOURS_OR_PAID")
	}
	c := books[me][clean(name)]
	if c == nil || c.Addr != r.From {
		panic("NAME_DOES_NOT_MATCH_ASKER")
	}
	if int64(unsafe.OriginSend().AmountOf("ugnot")) != r.Amount {
		panic("WRONG_AMOUNT")
	}
	r.Paid = true
	pay(cur, me, name, " for "+r.Note)
}

func gnot(u int64) string {
	whole := u / 1_000_000
	frac := (u % 1_000_000) / 10_000
	if frac == 0 {
		return strconv.FormatInt(whole, 10) + " GNOT"
	}
	return strconv.FormatInt(whole, 10) + " point " + strconv.FormatInt(frac, 10) + " GNOT"
}

// Render gives plain sentences, newest first, so a screen reader reads it
// top to bottom with no tables or charts.
func Render(path string) string {
	a := address(path)
	h := history[a]
	if len(h) == 0 {
		return "# Earshot\n\nNothing yet.\n"
	}
	out := "# Earshot\n\nYou have " + strconv.Itoa(len(books[a])) + " contacts.\n\n"
	for i := len(h) - 1; i >= 0 && i >= len(h)-5; i-- {
		out += h[i] + "\n\n"
	}
	return out
}
