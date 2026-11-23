export function useTrips() {
  interface Trip {
    id: number;
    name: string;
    country: string;
    price: number;
  }

  const trips: Trip[] = [
    { id: 1, name: 'Santorini', country: 'Grecja', price: 3500 },
    { id: 2, name: 'Antalya', country: 'Turcja', price: 2500 },
    { id: 3, name: 'Kreta', country: 'Grecja', price: 2800 },
    { id: 4, name: 'Cypr', country: 'Cypr', price: 4000 },
  ];

  const filterTripsByCountry = (country: string): Trip[] => {
    return trips.filter((trip) => trip.country === country);
  };

  const findTripByName = (name: string): Trip | undefined => {
    return trips.find((trip) => trip.name === name);
  };

  const sortTripsByPrice = (ascending: boolean = true): Trip[] => {
    return trips.toSorted((a, b) =>
      ascending ? a.price - b.price : b.price - a.price,
    );
  };

  return {
    trips,
    filterTripsByCountry,
    findTripByName,
    sortTripsByPrice,
  };
}
