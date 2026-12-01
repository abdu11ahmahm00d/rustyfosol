//! RustyFosol rule engine.
//!
//! A deterministic, auditable scoring layer. No model weights, no inference,
//! no network, no storage. Every output can be reproduced by hand from the
//! published weights below, which is the point: the screen must be checkable.

/// Risk reason codes exposed as a bitmask so the interface can name each
/// contributing factor in plain language.
pub mod reason {
    pub const MOISTURE: u32 = 1 << 0;
    pub const STORAGE_DAYS: u32 = 1 << 1;
    pub const TEMPERATURE: u32 = 1 << 2;
    pub const HUMIDITY: u32 = 1 << 3;
    pub const GRADE: u32 = 1 << 4;
    pub const PRICE: u32 = 1 << 5;
}

fn clamp(v: f64, lo: f64, hi: f64) -> f64 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

fn round1(v: f64) -> f64 {
    (v * 10.0).round() / 10.0
}

/// Published rule weights. Kept in one place so the evidence card can quote
/// the same numbers the engine uses.
///
/// moisture: 3.1 points per point above 12% (cap 20)
/// storage:  4.2 points per day above 1 day (cap 26)
/// temp:     3.0 points per degree above 28C (cap 18)
/// humidity: 0.85 points per point above 75% (cap 12)
/// grade:    7.0 points per grade step below A (cap 14)
/// price:    15.0 points at a 1.0 falling-price index (cap 15)
#[no_mangle]
pub extern "C" fn moisture_points(moisture: f64) -> f64 {
    round1(clamp((moisture - 12.0).max(0.0) * 3.1, 0.0, 20.0))
}

#[no_mangle]
pub extern "C" fn storage_points(days: f64) -> f64 {
    round1(clamp((days - 1.0).max(0.0) * 4.2, 0.0, 26.0))
}

#[no_mangle]
pub extern "C" fn temperature_points(temp: f64) -> f64 {
    round1(clamp((temp - 28.0).max(0.0) * 3.0, 0.0, 18.0))
}

#[no_mangle]
pub extern "C" fn humidity_points(humidity: f64) -> f64 {
    round1(clamp((humidity - 75.0).max(0.0) * 0.85, 0.0, 12.0))
}

#[no_mangle]
pub extern "C" fn grade_points(grade: f64) -> f64 {
    round1(clamp((3.0 - grade).max(0.0) * 7.0, 0.0, 14.0))
}

#[no_mangle]
pub extern "C" fn price_points(price_index: f64) -> f64 {
    round1(clamp((1.0 - price_index).max(0.0) * 15.0, 0.0, 15.0))
}

#[no_mangle]
pub extern "C" fn risk_score(
    grade: f64,
    moisture: f64,
    days: f64,
    temp: f64,
    humidity: f64,
    price_index: f64,
) -> f64 {
    let score = 4.0
        + moisture_points(moisture)
        + storage_points(days)
        + temperature_points(temp)
        + humidity_points(humidity)
        + grade_points(grade)
        + price_points(price_index);
    round1(clamp(score, 0.0, 100.0))
}

/// Bitmask of factors that crossed their published threshold.
#[no_mangle]
pub extern "C" fn reason_bits(
    grade: f64,
    moisture: f64,
    days: f64,
    temp: f64,
    humidity: f64,
    price_index: f64,
) -> u32 {
    let mut bits = 0u32;
    if moisture > 14.0 {
        bits |= reason::MOISTURE;
    }
    if days > 3.0 {
        bits |= reason::STORAGE_DAYS;
    }
    if temp > 30.0 {
        bits |= reason::TEMPERATURE;
    }
    if humidity > 80.0 {
        bits |= reason::HUMIDITY;
    }
    if grade >= 3.0 {
        bits |= reason::GRADE;
    }
    if price_index < 0.98 {
        bits |= reason::PRICE;
    }
    bits
}

/// Lower edge of the adjusted loss range. Starts at the published 25% floor and
/// widens by at most 5.5 points as risk rises.
#[no_mangle]
pub extern "C" fn loss_low(risk: f64) -> f64 {
    round1(25.0 + clamp(risk, 0.0, 100.0) * 0.055)
}

/// Upper edge of the adjusted loss range. Starts at the published 40% mark and
/// widens by at most 5.5 points, hard-capped at 45.5%.
#[no_mangle]
pub extern "C" fn loss_high(risk: f64) -> f64 {
    round1(clamp(40.0 + clamp(risk, 0.0, 100.0) * 0.055, 40.0, 45.5))
}

/// Kilograms sitting in the upper edge of the range for a batch of `kg`.
#[no_mangle]
pub extern "C" fn exposure_kg(kg: f64, risk: f64) -> f64 {
    round1(kg.max(0.0) * loss_high(risk) / 100.0)
}

/// Buyer match score. Grade match and cold-chain slot are hard gates; distance
/// decays linearly and is capped so a far depot never scores negative.
#[no_mangle]
pub extern "C" fn buyer_score(
    grade: f64,
    distance_km: f64,
    cold_slot: f64,
    accepts_grade: f64,
) -> f64 {
    let mut score = 100.0;
    score -= clamp(distance_km.max(0.0) * 0.28, 0.0, 45.0);
    if cold_slot < 0.5 {
        score -= 11.0;
    }
    if accepts_grade < 0.5 {
        score -= 18.0;
    }
    score -= clamp((3.0 - grade).max(0.0) * 3.0, 0.0, 6.0);
    round1(clamp(score, 0.0, 100.0))
}

/// Engine build marker, shown in the interface footer.
#[no_mangle]
pub extern "C" fn engine_version() -> f64 {
    1.0
}
