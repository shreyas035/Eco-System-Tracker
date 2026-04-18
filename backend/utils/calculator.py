def calculate_electricity(units, carbon_intensity):
    # convert g → kg
    return units * (carbon_intensity / 1000)

PETROL_CO2 = 2.31
DIESEL_CO2 = 2.68

def calculate_travel(distance, fuel, mileage):
    fuel_used = distance / mileage

    if fuel == "petrol":
        return fuel_used * PETROL_CO2
    elif fuel == "diesel":
        return fuel_used * DIESEL_CO2

    return 0