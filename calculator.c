#include <math.h>

/* Monthly energy consumption in kWh (units). */
double calculate_units(double watts, double hours_per_day, int days) {
    if (watts < 0 || hours_per_day < 0 || hours_per_day > 24 || days < 1) {
        return -1.0;
    }
    return (watts * hours_per_day * days) / 1000.0;
}

/* Progressive tariff from the project PPT:
   0-100: Rs 3/unit, 101-200: Rs 5/unit,
   201-300: Rs 7/unit, above 300: Rs 9/unit.
   Add Rs 50 fixed charge and 5% duty. */
double calculate_bill(double units) {
    double energy_charge = 0.0;
    double remaining = units;

    if (units < 0) return -1.0;

    if (remaining > 300.0) {
        energy_charge += (remaining - 300.0) * 9.0;
        remaining = 300.0;
    }
    if (remaining > 200.0) {
        energy_charge += (remaining - 200.0) * 7.0;
        remaining = 200.0;
    }
    if (remaining > 100.0) {
        energy_charge += (remaining - 100.0) * 5.0;
        remaining = 100.0;
    }
    energy_charge += remaining * 3.0;

    double subtotal = energy_charge + 50.0;
    return subtotal + (subtotal * 0.05);
}
