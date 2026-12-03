#![cfg_attr(all(not(test), target_arch = "wasm32"), no_std)]

/// Computes total line cost in AUD integer cents: `(unit_cents + addons_cents) * qty`.
/// Uses saturating arithmetic to guarantee overflow safety.
#[no_mangle]
pub extern "C" fn calc_line_total_cents(unit_cents: u64, qty: u32, addons_cents: u64) -> u64 {
    if qty == 0 {
        return 0;
    }
    let single_unit = unit_cents.saturating_add(addons_cents);
    single_unit.saturating_mul(qty as u64)
}

/// Computes the Australian 10% GST component included in a GST-inclusive AUD gross price.
/// Exact integer rounding to nearest cent: `(gross_cents + 5) / 11`.
#[no_mangle]
pub extern "C" fn calc_au_gst_included_cents(gross_cents: u64) -> u64 {
    if gross_cents == 0 {
        return 0;
    }
    gross_cents.saturating_add(5) / 11
}

/// Computes tiered bundle loyalty savings on pick-up orders:
/// - 8+ items: 10% bundle discount (rounded to nearest cent)
/// - 4..7 items: 5% bundle discount (rounded to nearest cent)
/// - <4 items: 0 cents
#[no_mangle]
pub extern "C" fn calc_combo_discount_cents(subtotal_cents: u64, total_items: u32) -> u64 {
    if subtotal_cents == 0 || total_items < 4 {
        return 0;
    }
    if total_items >= 8 {
        subtotal_cents.saturating_mul(10).saturating_add(50) / 100
    } else {
        subtotal_cents.saturating_mul(5).saturating_add(50) / 100
    }
}

/// Computes deterministic Melbourne event & corporate catering quote in AUD integer cents.
/// Tiers: 0 = Laneway Express (A$29/pp), 1 = Queen Vic Grill Feast (A$39/pp), 2 = Full Sarajevo Banquet (A$54/pp)
/// Extras: add_sides != 0 adds A$7/pp; add_drinks != 0 adds A$6/pp
/// Volume discount: 150+ guests -> 15%, 80+ guests -> 10%, 40+ guests -> 5%
#[no_mangle]
pub extern "C" fn calc_catering_quote_cents(
    guests: u32,
    tier: u32,
    add_sides: u32,
    add_drinks: u32,
) -> u64 {
    if guests == 0 {
        return 0;
    }
    let base_pp_cents: u64 = match tier {
        0 => 2900,
        1 => 3900,
        _ => 5400,
    };
    let sides_pp: u64 = if add_sides != 0 { 700 } else { 0 };
    let drinks_pp: u64 = if add_drinks != 0 { 600 } else { 0 };
    let pp_total = base_pp_cents.saturating_add(sides_pp).saturating_add(drinks_pp);
    let gross = pp_total.saturating_mul(guests as u64);

    let discount_pct: u64 = if guests >= 150 {
        15
    } else if guests >= 80 {
        10
    } else if guests >= 40 {
        5
    } else {
        0
    };

    if discount_pct == 0 {
        return gross;
    }
    let discount = gross.saturating_mul(discount_pct).saturating_add(50) / 100;
    gross.saturating_sub(discount)
}

/// Estimates charcoal kitchen preparation time in minutes.
#[no_mangle]
pub extern "C" fn estimate_prep_minutes(total_items: u32, is_peak: u32) -> u32 {
    if total_items == 0 {
        return 0;
    }
    let base: u32 = 9;
    let per_item = total_items.min(20).saturating_mul(2);
    let peak_pad: u32 = if is_peak != 0 { 8 } else { 0 };
    (base + per_item + peak_pad).min(45)
}

#[cfg(all(not(test), target_arch = "wasm32"))]
#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    loop {}
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_line_total_zero_and_addons() {
        assert_eq!(calc_line_total_cents(2800, 0, 350), 0);
        assert_eq!(calc_line_total_cents(2800, 2, 350), 6300);
        assert_eq!(calc_line_total_cents(u64::MAX, 2, 100), u64::MAX);
    }

    #[test]
    fn test_au_gst_included() {
        assert_eq!(calc_au_gst_included_cents(0), 0);
        assert_eq!(calc_au_gst_included_cents(1100), 100);
        assert_eq!(calc_au_gst_included_cents(2800), 255);
    }

    #[test]
    fn test_combo_discount_tiers() {
        assert_eq!(calc_combo_discount_cents(5000, 3), 0);
        assert_eq!(calc_combo_discount_cents(10000, 4), 500);
        assert_eq!(calc_combo_discount_cents(20000, 8), 2000);
        assert_eq!(calc_combo_discount_cents(0, 10), 0);
    }

    #[test]
    fn test_catering_quote_and_discounts() {
        assert_eq!(calc_catering_quote_cents(0, 1, 1, 1), 0);
        assert_eq!(calc_catering_quote_cents(20, 0, 0, 0), 58_000);
        // 50 guests, tier 1 ($39) + sides ($7) = $46/pp -> $2300 - 5% = $2185 -> 218500c
        assert_eq!(calc_catering_quote_cents(50, 1, 1, 0), 218_500);
        // 100 guests, tier 2 ($54) + drinks ($6) = $60/pp -> $6000 - 10% = $5400 -> 540000c
        assert_eq!(calc_catering_quote_cents(100, 2, 0, 1), 540_000);
        // 160 guests, tier 0 ($29) = $4640 - 15% = $3944 -> 394400c
        assert_eq!(calc_catering_quote_cents(160, 0, 0, 0), 394_400);
    }

    #[test]
    fn test_estimate_prep_minutes() {
        assert_eq!(estimate_prep_minutes(0, 1), 0);
        assert_eq!(estimate_prep_minutes(2, 0), 13);
        assert_eq!(estimate_prep_minutes(2, 1), 21);
        assert_eq!(estimate_prep_minutes(30, 1), 45);
    }
}
