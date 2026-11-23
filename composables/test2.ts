import type { Trip } from '~/types/book';

export function getAvailableTrips(trips: Trip[], country: string): Trip[] {
  return trips
    .filter(
      (trip) =>
        trip.country.toLocaleLowerCase() === country.toLocaleLowerCase() &&
        trip.available,
    )
    .toSorted((a, b) => a.price - b.price);
}
