package earshot

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
)

func TestHistoryCapped(t *testing.T) {
	zed := testutils.TestAddress("zed")
	for i := 0; i < MaxHistory+10; i++ {
		say(zed, "line "+itoa64(int64(i)))
	}
	if n := len(history[zed]); n != MaxHistory {
		t.Fatalf("history has %d lines, want %d", n, MaxHistory)
	}
	if history[zed][0] != "line 10" || history[zed][MaxHistory-1] != "line 59" {
		t.Fatal("oldest lines must be dropped, newest kept")
	}
}

func TestGnotWords(t *testing.T) {
	cases := map[int64]string{
		5_000_000: "5 GNOT",
		2_500_000: "2 point 5 GNOT",
		1_230_000: "1 point 23 GNOT",
		1:         "0 point 000001 GNOT",
		0:         "0 GNOT",
	}
	for u, want := range cases {
		if got := gnot(u); got != want {
			t.Fatalf("gnot(%d) = %q, want %q", u, got, want)
		}
	}
	if strings.Contains(gnot(2_500_000), "50") {
		t.Fatal("no trailing zeros")
	}
}

func TestCleanNote(t *testing.T) {
	if got := cleanNote("  # big *news* [x](y)\n "); got != "big  news   x (y)" {
		t.Fatalf("cleanNote = %q", got)
	}
	long := strings.Repeat("é", maxNoteLen+5)
	if n := len([]rune(cleanNote(long))); n != maxNoteLen {
		t.Fatalf("note has %d runes, want %d", n, maxNoteLen)
	}
}
