package trustlayer

import (
	"strconv"
	"testing"

	"std"
)

// TestCategoryWeights verifies the transparent protocol weights.
func TestCategoryWeights(t *testing.T) {
	expected := map[string]int{
		"project":     10,
		"opensource":  15,
		"community":    8,
		"achievement": 12,
		"mentorship":   5,
	}
	for _, category := range categoryOrder {
		if CategoryPoints(category) != expected[category] {
			t.Fatalf("unexpected weight for %s: got %d", category, CategoryPoints(category))
		}
	}
	if CategoryPoints("unknown") != 0 {
		t.Fatal("unknown categories must have zero weight")
	}
}

// TestUsernameValidation checks the shared username policy.
func TestUsernameValidation(t *testing.T) {
	valid := []string{"mira", "dario.voss", "ada-mensah", "user_01"}
	for _, username := range valid {
		if !validUsername(username) {
			t.Fatalf("expected %q to be valid", username)
		}
	}
	invalid := []string{"ab", "", "has space", "slash/name", stringsRepeat("x", 25)}
	for _, username := range invalid {
		if validUsername(username) {
			t.Fatalf("expected %q to be invalid", username)
		}
	}
}

// TestAttestationIDsAreUnique checks that repeated issuance cannot collide.
func TestAttestationIDsAreUnique(t *testing.T) {
	issuer := std.Address("g1u7y4z5gq6z5gq6z5gq6z5gq6z5gq6z5gq6z5gq")
	recipient := std.Address("g1abcdefghijklmnopqrstuvwxyz234567abcdefg")
	seen := make(map[string]bool)
	for i := 0; i < 25; i++ {
		id := newAttestationID(issuer, recipient, "Contribution "+strconv.Itoa(i), 1700000000)
		if seen[id] {
			t.Fatalf("duplicate attestation id: %s", id)
		}
		seen[id] = true
	}
}

// TestReputationExcludesRevoked verifies that only active records count.
func TestReputationExcludesRevoked(t *testing.T) {
	recipient := "g1abcdefghijklmnopqrstuvwxyz234567abcdefg"
	attestations["test_active"] = &Attestation{
		ID:        "att_test_active",
		Recipient: recipient,
		Category:  "opensource",
		Status:    StatusActive,
		Points:    15,
	}
	attestations["test_revoked"] = &Attestation{
		ID:        "att_test_revoked",
		Recipient: recipient,
		Category:  "project",
		Status:    StatusRevoked,
		Points:    10,
	}
	attestationIDs = append(attestationIDs, "test_active", "test_revoked")

	if got := ReputationOf(recipient); got != 15 {
		t.Fatalf("expected 15 points, got %d", got)
	}
	breakdown := BreakdownOf(recipient)
	if breakdown["opensource"] != 15 {
		t.Fatalf("expected open-source breakdown of 15, got %d", breakdown["opensource"])
	}
	if breakdown["project"] != 0 {
		t.Fatalf("revoked records must not contribute, got %d", breakdown["project"])
	}
}

func stringsRepeat(s string, count int) string {
	out := ""
	for i := 0; i < count; i++ {
		out += s
	}
	return out
}
