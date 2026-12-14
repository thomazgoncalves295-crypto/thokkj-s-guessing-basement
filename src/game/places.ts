import type { Region } from './types'

export type Continent = 'EU' | 'NA' | 'SA' | 'AS' | 'AF' | 'OC'

export interface City {
  name: string
  country: string
  cc: string
  continent: Continent
  lat: number
  lng: number
  /** rough urban radius to sample within, km */
  radiusKm: number
}

export interface Zone {
  country: string
  cc: string
  continent: Continent
  /** south, west, north, east */
  bbox: [number, number, number, number]
  weight: number
}

// Cities in countries with official Street View coverage.
// [name, country, cc, continent, lat, lng, radiusKm]
const CITY_ROWS: [string, string, string, Continent, number, number, number][] = [
  // Europe
  ['London', 'United Kingdom', 'GB', 'EU', 51.507, -0.128, 12],
  ['Manchester', 'United Kingdom', 'GB', 'EU', 53.48, -2.242, 5],
  ['Edinburgh', 'United Kingdom', 'GB', 'EU', 55.953, -3.189, 4],
  ['Birmingham', 'United Kingdom', 'GB', 'EU', 52.486, -1.89, 6],
  ['Dublin', 'Ireland', 'IE', 'EU', 53.35, -6.26, 5],
  ['Paris', 'France', 'FR', 'EU', 48.857, 2.352, 7],
  ['Lyon', 'France', 'FR', 'EU', 45.764, 4.836, 4],
  ['Marseille', 'France', 'FR', 'EU', 43.296, 5.37, 5],
  ['Toulouse', 'France', 'FR', 'EU', 43.605, 1.444, 4],
  ['Bordeaux', 'France', 'FR', 'EU', 44.838, -0.579, 4],
  ['Madrid', 'Spain', 'ES', 'EU', 40.417, -3.704, 6],
  ['Barcelona', 'Spain', 'ES', 'EU', 41.385, 2.173, 5],
  ['Seville', 'Spain', 'ES', 'EU', 37.389, -5.984, 3],
  ['Valencia', 'Spain', 'ES', 'EU', 39.47, -0.376, 4],
  ['Bilbao', 'Spain', 'ES', 'EU', 43.263, -2.935, 3],
  ['Lisbon', 'Portugal', 'PT', 'EU', 38.722, -9.139, 4],
  ['Porto', 'Portugal', 'PT', 'EU', 41.158, -8.629, 3],
  ['Berlin', 'Germany', 'DE', 'EU', 52.52, 13.405, 9],
  ['Hamburg', 'Germany', 'DE', 'EU', 53.551, 9.993, 6],
  ['Munich', 'Germany', 'DE', 'EU', 48.137, 11.575, 6],
  ['Cologne', 'Germany', 'DE', 'EU', 50.938, 6.96, 5],
  ['Frankfurt', 'Germany', 'DE', 'EU', 50.11, 8.682, 4],
  ['Leipzig', 'Germany', 'DE', 'EU', 51.34, 12.375, 4],
  ['Amsterdam', 'Netherlands', 'NL', 'EU', 52.37, 4.895, 4],
  ['Rotterdam', 'Netherlands', 'NL', 'EU', 51.924, 4.478, 4],
  ['Brussels', 'Belgium', 'BE', 'EU', 50.85, 4.352, 4],
  ['Antwerp', 'Belgium', 'BE', 'EU', 51.219, 4.402, 3],
  ['Luxembourg', 'Luxembourg', 'LU', 'EU', 49.612, 6.13, 2],
  ['Zurich', 'Switzerland', 'CH', 'EU', 47.377, 8.541, 3],
  ['Geneva', 'Switzerland', 'CH', 'EU', 46.204, 6.143, 3],
  ['Vienna', 'Austria', 'AT', 'EU', 48.208, 16.373, 6],
  ['Rome', 'Italy', 'IT', 'EU', 41.903, 12.496, 7],
  ['Milan', 'Italy', 'IT', 'EU', 45.464, 9.19, 5],
  ['Naples', 'Italy', 'IT', 'EU', 40.852, 14.268, 4],
  ['Turin', 'Italy', 'IT', 'EU', 45.07, 7.687, 4],
  ['Florence', 'Italy', 'IT', 'EU', 43.77, 11.256, 3],
  ['Palermo', 'Italy', 'IT', 'EU', 38.116, 13.361, 3],
  ['Copenhagen', 'Denmark', 'DK', 'EU', 55.676, 12.568, 5],
  ['Oslo', 'Norway', 'NO', 'EU', 59.914, 10.752, 5],
  ['Bergen', 'Norway', 'NO', 'EU', 60.392, 5.322, 3],
  ['Stockholm', 'Sweden', 'SE', 'EU', 59.329, 18.069, 6],
  ['Gothenburg', 'Sweden', 'SE', 'EU', 57.709, 11.975, 4],
  ['Helsinki', 'Finland', 'FI', 'EU', 60.17, 24.938, 5],
  ['Tallinn', 'Estonia', 'EE', 'EU', 59.437, 24.754, 3],
  ['Riga', 'Latvia', 'LV', 'EU', 56.95, 24.105, 4],
  ['Vilnius', 'Lithuania', 'LT', 'EU', 54.687, 25.28, 4],
  ['Warsaw', 'Poland', 'PL', 'EU', 52.23, 21.012, 7],
  ['Krakow', 'Poland', 'PL', 'EU', 50.065, 19.945, 4],
  ['Gdansk', 'Poland', 'PL', 'EU', 54.352, 18.646, 4],
  ['Wroclaw', 'Poland', 'PL', 'EU', 51.108, 17.039, 4],
  ['Prague', 'Czechia', 'CZ', 'EU', 50.075, 14.438, 5],
  ['Brno', 'Czechia', 'CZ', 'EU', 49.195, 16.607, 3],
  ['Bratislava', 'Slovakia', 'SK', 'EU', 48.149, 17.107, 3],
  ['Budapest', 'Hungary', 'HU', 'EU', 47.498, 19.04, 6],
  ['Ljubljana', 'Slovenia', 'SI', 'EU', 46.056, 14.506, 3],
  ['Zagreb', 'Croatia', 'HR', 'EU', 45.815, 15.982, 4],
  ['Split', 'Croatia', 'HR', 'EU', 43.508, 16.44, 2],
  ['Belgrade', 'Serbia', 'RS', 'EU', 44.787, 20.457, 5],
  ['Bucharest', 'Romania', 'RO', 'EU', 44.427, 26.103, 6],
  ['Cluj-Napoca', 'Romania', 'RO', 'EU', 46.771, 23.624, 3],
  ['Sofia', 'Bulgaria', 'BG', 'EU', 42.698, 23.322, 5],
  ['Athens', 'Greece', 'GR', 'EU', 37.984, 23.728, 6],
  ['Thessaloniki', 'Greece', 'GR', 'EU', 40.64, 22.944, 4],
  ['Kyiv', 'Ukraine', 'UA', 'EU', 50.45, 30.523, 8],
  ['Lviv', 'Ukraine', 'UA', 'EU', 49.84, 24.03, 4],
  ['Moscow', 'Russia', 'RU', 'EU', 55.756, 37.617, 12],
  ['Saint Petersburg', 'Russia', 'RU', 'EU', 59.939, 30.316, 8],
  ['Reykjavik', 'Iceland', 'IS', 'EU', 64.147, -21.942, 3],
  ['Valletta', 'Malta', 'MT', 'EU', 35.899, 14.514, 3],
  // North America
  ['New York', 'United States', 'US', 'NA', 40.713, -74.006, 10],
  ['Los Angeles', 'United States', 'US', 'NA', 34.052, -118.244, 15],
  ['Chicago', 'United States', 'US', 'NA', 41.878, -87.63, 10],
  ['Houston', 'United States', 'US', 'NA', 29.76, -95.37, 12],
  ['Phoenix', 'United States', 'US', 'NA', 33.448, -112.074, 12],
  ['Philadelphia', 'United States', 'US', 'NA', 39.953, -75.165, 7],
  ['San Antonio', 'United States', 'US', 'NA', 29.424, -98.494, 10],
  ['San Diego', 'United States', 'US', 'NA', 32.716, -117.161, 8],
  ['Dallas', 'United States', 'US', 'NA', 32.777, -96.797, 10],
  ['San Francisco', 'United States', 'US', 'NA', 37.775, -122.419, 5],
  ['Seattle', 'United States', 'US', 'NA', 47.606, -122.332, 7],
  ['Denver', 'United States', 'US', 'NA', 39.739, -104.99, 8],
  ['Boston', 'United States', 'US', 'NA', 42.36, -71.059, 5],
  ['Miami', 'United States', 'US', 'NA', 25.762, -80.192, 6],
  ['Atlanta', 'United States', 'US', 'NA', 33.749, -84.388, 8],
  ['New Orleans', 'United States', 'US', 'NA', 29.951, -90.072, 5],
  ['Nashville', 'United States', 'US', 'NA', 36.163, -86.781, 6],
  ['Detroit', 'United States', 'US', 'NA', 42.331, -83.046, 7],
  ['Minneapolis', 'United States', 'US', 'NA', 44.978, -93.265, 6],
  ['Portland', 'United States', 'US', 'NA', 45.515, -122.679, 6],
  ['Salt Lake City', 'United States', 'US', 'NA', 40.761, -111.891, 6],
  ['Las Vegas', 'United States', 'US', 'NA', 36.17, -115.14, 8],
  ['Honolulu', 'United States', 'US', 'NA', 21.307, -157.858, 5],
  ['Anchorage', 'United States', 'US', 'NA', 61.218, -149.9, 6],
  ['Toronto', 'Canada', 'CA', 'NA', 43.653, -79.383, 10],
  ['Montreal', 'Canada', 'CA', 'NA', 45.502, -73.567, 7],
  ['Vancouver', 'Canada', 'CA', 'NA', 49.283, -123.121, 6],
  ['Calgary', 'Canada', 'CA', 'NA', 51.045, -114.072, 7],
  ['Ottawa', 'Canada', 'CA', 'NA', 45.421, -75.697, 6],
  ['Quebec City', 'Canada', 'CA', 'NA', 46.813, -71.208, 4],
  ['Halifax', 'Canada', 'CA', 'NA', 44.649, -63.575, 4],
  ['Mexico City', 'Mexico', 'MX', 'NA', 19.433, -99.133, 12],
  ['Guadalajara', 'Mexico', 'MX', 'NA', 20.659, -103.349, 8],
  ['Monterrey', 'Mexico', 'MX', 'NA', 25.686, -100.316, 8],
  ['Puebla', 'Mexico', 'MX', 'NA', 19.041, -98.206, 5],
  ['Merida', 'Mexico', 'MX', 'NA', 20.967, -89.623, 5],
  ['Tijuana', 'Mexico', 'MX', 'NA', 32.515, -117.038, 6],
  ['Guatemala City', 'Guatemala', 'GT', 'NA', 14.634, -90.507, 5],
  ['San Jose', 'Costa Rica', 'CR', 'NA', 9.928, -84.091, 4],
  ['Panama City', 'Panama', 'PA', 'NA', 8.983, -79.517, 5],
  ['Santo Domingo', 'Dominican Republic', 'DO', 'NA', 18.486, -69.931, 5],
  ['San Juan', 'Puerto Rico', 'PR', 'NA', 18.466, -66.106, 4],
  // South America
  ['São Paulo', 'Brazil', 'BR', 'SA', -23.55, -46.633, 14],
  ['Rio de Janeiro', 'Brazil', 'BR', 'SA', -22.907, -43.173, 10],
  ['Belo Horizonte', 'Brazil', 'BR', 'SA', -19.917, -43.934, 7],
  ['Brasília', 'Brazil', 'BR', 'SA', -15.794, -47.882, 8],
  ['Salvador', 'Brazil', 'BR', 'SA', -12.978, -38.501, 7],
  ['Fortaleza', 'Brazil', 'BR', 'SA', -3.732, -38.527, 7],
  ['Recife', 'Brazil', 'BR', 'SA', -8.048, -34.877, 6],
  ['Curitiba', 'Brazil', 'BR', 'SA', -25.429, -49.271, 7],
  ['Porto Alegre', 'Brazil', 'BR', 'SA', -30.035, -51.218, 7],
  ['Manaus', 'Brazil', 'BR', 'SA', -3.119, -60.022, 7],
  ['Belém', 'Brazil', 'BR', 'SA', -1.456, -48.502, 6],
  ['Goiânia', 'Brazil', 'BR', 'SA', -16.686, -49.265, 6],
  ['Florianópolis', 'Brazil', 'BR', 'SA', -27.595, -48.548, 5],
  ['Campinas', 'Brazil', 'BR', 'SA', -22.906, -47.061, 5],
  ['Natal', 'Brazil', 'BR', 'SA', -5.795, -35.209, 5],
  ['Campo Grande', 'Brazil', 'BR', 'SA', -20.469, -54.62, 5],
  ['Cuiabá', 'Brazil', 'BR', 'SA', -15.601, -56.097, 5],
  ['São Luís', 'Brazil', 'BR', 'SA', -2.53, -44.303, 5],
  ['Vitória', 'Brazil', 'BR', 'SA', -20.315, -40.312, 4],
  ['Maceió', 'Brazil', 'BR', 'SA', -9.665, -35.735, 4],
  ['João Pessoa', 'Brazil', 'BR', 'SA', -7.115, -34.863, 4],
  ['Londrina', 'Brazil', 'BR', 'SA', -23.31, -51.163, 4],
  ['Buenos Aires', 'Argentina', 'AR', 'SA', -34.604, -58.382, 10],
  ['Córdoba', 'Argentina', 'AR', 'SA', -31.42, -64.189, 6],
  ['Rosario', 'Argentina', 'AR', 'SA', -32.947, -60.639, 5],
  ['Mendoza', 'Argentina', 'AR', 'SA', -32.889, -68.845, 5],
  ['Santiago', 'Chile', 'CL', 'SA', -33.449, -70.669, 10],
  ['Valparaíso', 'Chile', 'CL', 'SA', -33.047, -71.613, 4],
  ['Montevideo', 'Uruguay', 'UY', 'SA', -34.901, -56.164, 6],
  ['Bogotá', 'Colombia', 'CO', 'SA', 4.711, -74.072, 10],
  ['Medellín', 'Colombia', 'CO', 'SA', 6.244, -75.581, 6],
  ['Cali', 'Colombia', 'CO', 'SA', 3.452, -76.532, 6],
  ['Lima', 'Peru', 'PE', 'SA', -12.046, -77.043, 12],
  ['Cusco', 'Peru', 'PE', 'SA', -13.532, -71.968, 3],
  ['Quito', 'Ecuador', 'EC', 'SA', -0.181, -78.468, 7],
  ['Guayaquil', 'Ecuador', 'EC', 'SA', -2.171, -79.922, 6],
  ['La Paz', 'Bolivia', 'BO', 'SA', -16.5, -68.15, 5],
  ['Santa Cruz', 'Bolivia', 'BO', 'SA', -17.784, -63.182, 6],
  ['Asunción', 'Paraguay', 'PY', 'SA', -25.264, -57.576, 5],
  // Asia
  ['Tokyo', 'Japan', 'JP', 'AS', 35.682, 139.759, 15],
  ['Osaka', 'Japan', 'JP', 'AS', 34.694, 135.502, 8],
  ['Kyoto', 'Japan', 'JP', 'AS', 35.012, 135.768, 5],
  ['Sapporo', 'Japan', 'JP', 'AS', 43.062, 141.354, 6],
  ['Fukuoka', 'Japan', 'JP', 'AS', 33.59, 130.402, 6],
  ['Nagoya', 'Japan', 'JP', 'AS', 35.181, 136.907, 7],
  ['Hiroshima', 'Japan', 'JP', 'AS', 34.385, 132.455, 5],
  ['Seoul', 'South Korea', 'KR', 'AS', 37.567, 126.978, 12],
  ['Busan', 'South Korea', 'KR', 'AS', 35.18, 129.075, 7],
  ['Taipei', 'Taiwan', 'TW', 'AS', 25.033, 121.565, 7],
  ['Kaohsiung', 'Taiwan', 'TW', 'AS', 22.627, 120.301, 6],
  ['Hong Kong', 'Hong Kong', 'HK', 'AS', 22.32, 114.17, 6],
  ['Bangkok', 'Thailand', 'TH', 'AS', 13.756, 100.502, 12],
  ['Chiang Mai', 'Thailand', 'TH', 'AS', 18.788, 98.985, 4],
  ['Kuala Lumpur', 'Malaysia', 'MY', 'AS', 3.139, 101.687, 8],
  ['Singapore', 'Singapore', 'SG', 'AS', 1.352, 103.82, 10],
  ['Jakarta', 'Indonesia', 'ID', 'AS', -6.208, 106.846, 12],
  ['Surabaya', 'Indonesia', 'ID', 'AS', -7.258, 112.752, 7],
  ['Bandung', 'Indonesia', 'ID', 'AS', -6.917, 107.619, 6],
  ['Denpasar', 'Indonesia', 'ID', 'AS', -8.65, 115.216, 5],
  ['Manila', 'Philippines', 'PH', 'AS', 14.6, 120.984, 10],
  ['Cebu', 'Philippines', 'PH', 'AS', 10.316, 123.885, 5],
  ['Ho Chi Minh City', 'Vietnam', 'VN', 'AS', 10.823, 106.63, 8],
  ['Hanoi', 'Vietnam', 'VN', 'AS', 21.028, 105.854, 7],
  ['Phnom Penh', 'Cambodia', 'KH', 'AS', 11.556, 104.928, 5],
  ['Mumbai', 'India', 'IN', 'AS', 19.076, 72.878, 12],
  ['Delhi', 'India', 'IN', 'AS', 28.614, 77.209, 15],
  ['Bengaluru', 'India', 'IN', 'AS', 12.972, 77.595, 10],
  ['Chennai', 'India', 'IN', 'AS', 13.083, 80.271, 9],
  ['Kolkata', 'India', 'IN', 'AS', 22.573, 88.364, 9],
  ['Hyderabad', 'India', 'IN', 'AS', 17.385, 78.487, 10],
  ['Colombo', 'Sri Lanka', 'LK', 'AS', 6.927, 79.861, 5],
  ['Dhaka', 'Bangladesh', 'BD', 'AS', 23.811, 90.413, 7],
  ['Ulaanbaatar', 'Mongolia', 'MN', 'AS', 47.886, 106.906, 6],
  ['Almaty', 'Kazakhstan', 'KZ', 'AS', 43.222, 76.851, 8],
  ['Bishkek', 'Kyrgyzstan', 'KG', 'AS', 42.875, 74.57, 5],
  ['Istanbul', 'Turkey', 'TR', 'AS', 41.008, 28.978, 12],
  ['Ankara', 'Turkey', 'TR', 'AS', 39.934, 32.86, 8],
  ['Izmir', 'Turkey', 'TR', 'AS', 38.423, 27.143, 6],
  ['Tel Aviv', 'Israel', 'IL', 'AS', 32.085, 34.782, 5],
  ['Jerusalem', 'Israel', 'IL', 'AS', 31.769, 35.216, 4],
  ['Amman', 'Jordan', 'JO', 'AS', 31.954, 35.911, 6],
  ['Dubai', 'United Arab Emirates', 'AE', 'AS', 25.205, 55.271, 12],
  ['Abu Dhabi', 'United Arab Emirates', 'AE', 'AS', 24.454, 54.377, 7],
  ['Doha', 'Qatar', 'QA', 'AS', 25.285, 51.531, 6],
  // Africa
  ['Johannesburg', 'South Africa', 'ZA', 'AF', -26.204, 28.047, 12],
  ['Cape Town', 'South Africa', 'ZA', 'AF', -33.925, 18.424, 10],
  ['Durban', 'South Africa', 'ZA', 'AF', -29.858, 31.022, 8],
  ['Pretoria', 'South Africa', 'ZA', 'AF', -25.747, 28.229, 8],
  ['Port Elizabeth', 'South Africa', 'ZA', 'AF', -33.958, 25.6, 6],
  ['Gaborone', 'Botswana', 'BW', 'AF', -24.628, 25.923, 5],
  ['Windhoek', 'Namibia', 'NA', 'AF', -22.56, 17.066, 5],
  ['Nairobi', 'Kenya', 'KE', 'AF', -1.292, 36.822, 9],
  ['Mombasa', 'Kenya', 'KE', 'AF', -4.043, 39.668, 5],
  ['Kampala', 'Uganda', 'UG', 'AF', 0.347, 32.582, 7],
  ['Kigali', 'Rwanda', 'RW', 'AF', -1.944, 30.062, 5],
  ['Lagos', 'Nigeria', 'NG', 'AF', 6.524, 3.379, 12],
  ['Accra', 'Ghana', 'GH', 'AF', 5.604, -0.187, 8],
  ['Dakar', 'Senegal', 'SN', 'AF', 14.716, -17.467, 6],
  ['Tunis', 'Tunisia', 'TN', 'AF', 36.806, 10.181, 6],
  ['Antananarivo', 'Madagascar', 'MG', 'AF', -18.879, 47.508, 5],
  // Oceania
  ['Sydney', 'Australia', 'AU', 'OC', -33.869, 151.209, 15],
  ['Melbourne', 'Australia', 'AU', 'OC', -37.814, 144.963, 14],
  ['Brisbane', 'Australia', 'AU', 'OC', -27.47, 153.026, 10],
  ['Perth', 'Australia', 'AU', 'OC', -31.95, 115.86, 12],
  ['Adelaide', 'Australia', 'AU', 'OC', -34.929, 138.601, 9],
  ['Hobart', 'Australia', 'AU', 'OC', -42.882, 147.327, 5],
  ['Darwin', 'Australia', 'AU', 'OC', -12.463, 130.846, 5],
  ['Canberra', 'Australia', 'AU', 'OC', -35.281, 149.13, 7],
  ['Auckland', 'New Zealand', 'NZ', 'OC', -36.849, 174.763, 10],
  ['Wellington', 'New Zealand', 'NZ', 'OC', -41.286, 174.776, 5],
  ['Christchurch', 'New Zealand', 'NZ', 'OC', -43.532, 172.636, 6],
  ['Queenstown', 'New Zealand', 'NZ', 'OC', -45.031, 168.663, 2],
]

export const CITIES: City[] = CITY_ROWS.map(
  ([name, country, cc, continent, lat, lng, radiusKm]) => ({
    name, country, cc, continent, lat, lng, radiusKm,
  }),
)

// Boxes with decent official coverage, weighted by roughly how much there is.
// [country, cc, continent, south, west, north, east, weight]
const ZONE_ROWS: [string, string, Continent, number, number, number, number, number][] = [
  // Europe
  ['Portugal', 'PT', 'EU', 37.0, -9.4, 42.1, -6.3, 3],
  ['Spain', 'ES', 'EU', 36.2, -8.9, 43.6, 3.2, 8],
  ['France', 'FR', 'EU', 43.0, -4.5, 50.9, 7.6, 10],
  ['United Kingdom', 'GB', 'EU', 50.1, -5.5, 57.6, 1.6, 7],
  ['Ireland', 'IE', 'EU', 51.6, -10.2, 55.2, -6.1, 2],
  ['Belgium', 'BE', 'EU', 49.6, 2.6, 51.4, 6.3, 1],
  ['Netherlands', 'NL', 'EU', 51.3, 3.5, 53.4, 7.1, 1],
  ['Germany', 'DE', 'EU', 47.4, 6.0, 54.8, 14.9, 7],
  ['Denmark', 'DK', 'EU', 54.6, 8.2, 57.6, 12.6, 1.5],
  ['Norway', 'NO', 'EU', 58.1, 5.2, 64.5, 12.0, 4],
  ['Sweden', 'SE', 'EU', 55.4, 11.3, 63.5, 19.5, 5],
  ['Finland', 'FI', 'EU', 60.0, 21.5, 65.0, 30.0, 4],
  ['Estonia', 'EE', 'EU', 57.6, 22.0, 59.6, 28.0, 1],
  ['Latvia', 'LV', 'EU', 55.7, 21.1, 57.9, 27.9, 1],
  ['Lithuania', 'LT', 'EU', 53.9, 21.0, 56.4, 26.6, 1],
  ['Poland', 'PL', 'EU', 49.1, 14.2, 54.8, 24.0, 6],
  ['Czechia', 'CZ', 'EU', 48.6, 12.1, 51.0, 18.8, 2],
  ['Slovakia', 'SK', 'EU', 47.8, 17.0, 49.6, 22.5, 1],
  ['Austria', 'AT', 'EU', 46.4, 9.6, 48.9, 17.1, 2],
  ['Switzerland', 'CH', 'EU', 45.9, 6.0, 47.7, 10.4, 1.5],
  ['Italy', 'IT', 'EU', 37.0, 7.0, 46.5, 18.4, 7],
  ['Slovenia', 'SI', 'EU', 45.5, 13.5, 46.8, 16.5, 0.7],
  ['Croatia', 'HR', 'EU', 42.5, 13.6, 46.5, 19.3, 1.5],
  ['Serbia', 'RS', 'EU', 42.3, 19.0, 46.1, 22.9, 1.5],
  ['Hungary', 'HU', 'EU', 45.8, 16.2, 48.5, 22.8, 2],
  ['Romania', 'RO', 'EU', 43.7, 20.3, 48.2, 29.6, 4],
  ['Bulgaria', 'BG', 'EU', 41.3, 22.4, 44.2, 28.5, 2],
  ['Greece', 'GR', 'EU', 36.5, 20.2, 41.7, 26.5, 2.5],
  ['Ukraine', 'UA', 'EU', 45.5, 22.2, 52.3, 40.0, 5],
  ['Russia', 'RU', 'EU', 51.5, 30.0, 61.0, 50.0, 8],
  ['Iceland', 'IS', 'EU', 63.4, -24.0, 66.5, -13.5, 1],
  // North America
  ['United States (West)', 'US', 'NA', 31.5, -124.0, 48.8, -103.0, 14],
  ['United States (Central)', 'US', 'NA', 26.0, -103.0, 48.8, -90.0, 12],
  ['United States (East)', 'US', 'NA', 25.5, -90.0, 47.0, -67.5, 14],
  ['Canada', 'CA', 'NA', 42.5, -123.5, 54.0, -60.0, 10],
  ['Mexico', 'MX', 'NA', 15.0, -117.0, 32.5, -87.0, 7],
  ['Guatemala', 'GT', 'NA', 13.8, -92.2, 17.8, -88.3, 1],
  ['Costa Rica', 'CR', 'NA', 8.1, -85.9, 11.2, -82.6, 0.6],
  ['Panama', 'PA', 'NA', 7.2, -83.0, 9.6, -77.2, 0.5],
  ['Dominican Republic', 'DO', 'NA', 17.6, -71.9, 19.9, -68.4, 0.7],
  // South America
  ['Brazil (Southeast)', 'BR', 'SA', -25.3, -53.1, -14.2, -39.7, 10],
  ['Brazil (South)', 'BR', 'SA', -33.7, -57.6, -22.5, -48.0, 6],
  ['Brazil (Northeast)', 'BR', 'SA', -14.5, -46.0, -2.8, -34.8, 7],
  ['Brazil (Center-West)', 'BR', 'SA', -24.0, -58.0, -12.0, -46.0, 5],
  ['Brazil (North)', 'BR', 'SA', -10.0, -63.0, -1.0, -46.0, 2],
  ['Argentina', 'AR', 'SA', -41.0, -71.5, -22.0, -57.6, 8],
  ['Chile', 'CL', 'SA', -42.0, -73.7, -18.0, -69.5, 4],
  ['Uruguay', 'UY', 'SA', -35.0, -58.4, -30.1, -53.2, 1.2],
  ['Colombia', 'CO', 'SA', 1.0, -77.5, 11.0, -72.0, 4],
  ['Peru', 'PE', 'SA', -17.5, -81.0, -4.0, -69.5, 3],
  ['Ecuador', 'EC', 'SA', -4.5, -80.5, 1.2, -77.0, 1.5],
  ['Bolivia', 'BO', 'SA', -22.0, -69.0, -14.0, -62.0, 1.5],
  ['Paraguay', 'PY', 'SA', -27.3, -58.5, -22.0, -54.3, 0.6],
  // Asia
  ['Japan', 'JP', 'AS', 31.0, 129.5, 41.5, 141.9, 10],
  ['Japan (Hokkaido)', 'JP', 'AS', 41.5, 139.8, 45.4, 145.6, 2],
  ['South Korea', 'KR', 'AS', 34.5, 126.2, 38.4, 129.5, 3],
  ['Taiwan', 'TW', 'AS', 22.0, 120.1, 25.3, 121.9, 1.5],
  ['Philippines', 'PH', 'AS', 7.0, 120.0, 18.5, 126.0, 4],
  ['Thailand', 'TH', 'AS', 6.5, 98.3, 20.0, 105.5, 6],
  ['Malaysia', 'MY', 'AS', 1.3, 100.2, 6.6, 103.9, 2.5],
  ['Indonesia (Java)', 'ID', 'AS', -8.7, 105.2, -6.0, 114.5, 4],
  ['Indonesia (Sumatra)', 'ID', 'AS', -5.8, 95.3, 5.6, 106.0, 3],
  ['Cambodia', 'KH', 'AS', 10.4, 102.4, 14.6, 107.6, 1.5],
  ['India', 'IN', 'AS', 8.1, 68.5, 32.0, 88.0, 9],
  ['Sri Lanka', 'LK', 'AS', 5.9, 79.7, 9.8, 81.9, 1],
  ['Bangladesh', 'BD', 'AS', 20.8, 88.0, 26.6, 92.6, 1],
  ['Mongolia', 'MN', 'AS', 43.0, 90.0, 50.0, 116.0, 2],
  ['Kazakhstan', 'KZ', 'AS', 42.5, 51.0, 54.5, 82.0, 4],
  ['Kyrgyzstan', 'KG', 'AS', 39.5, 70.0, 43.2, 80.2, 1],
  ['Turkey', 'TR', 'AS', 36.2, 26.0, 42.0, 44.8, 5],
  ['Israel', 'IL', 'AS', 29.6, 34.3, 33.2, 35.8, 0.7],
  ['Jordan', 'JO', 'AS', 29.2, 35.0, 32.6, 39.3, 0.8],
  ['United Arab Emirates', 'AE', 'AS', 22.7, 51.6, 26.0, 56.4, 0.8],
  // Africa
  ['South Africa', 'ZA', 'AF', -34.8, 16.5, -22.2, 32.8, 9],
  ['Botswana', 'BW', 'AF', -26.8, 20.0, -18.0, 29.3, 2],
  ['Namibia', 'NA', 'AF', -28.9, 12.0, -17.0, 25.2, 1.5],
  ['Eswatini', 'SZ', 'AF', -27.3, 30.8, -25.7, 32.1, 0.3],
  ['Lesotho', 'LS', 'AF', -30.6, 27.0, -28.6, 29.4, 0.4],
  ['Kenya', 'KE', 'AF', -4.6, 34.0, 4.5, 41.5, 3],
  ['Uganda', 'UG', 'AF', -1.4, 29.6, 4.2, 35.0, 1.5],
  ['Rwanda', 'RW', 'AF', -2.8, 28.9, -1.1, 30.8, 0.5],
  ['Nigeria', 'NG', 'AF', 4.3, 2.7, 13.8, 14.6, 1.5],
  ['Ghana', 'GH', 'AF', 4.8, -3.2, 11.1, 1.1, 1.5],
  ['Senegal', 'SN', 'AF', 12.3, -17.5, 16.6, -11.4, 1.5],
  ['Tunisia', 'TN', 'AF', 30.3, 7.6, 37.3, 11.5, 1.5],
  ['Madagascar', 'MG', 'AF', -25.5, 43.3, -12.0, 50.4, 1],
  // Oceania
  ['Australia (East)', 'AU', 'OC', -39.0, 141.0, -16.0, 153.6, 10],
  ['Australia (South)', 'AU', 'OC', -38.5, 129.0, -26.0, 141.0, 4],
  ['Australia (West)', 'AU', 'OC', -35.1, 114.0, -20.0, 124.0, 4],
  ['Australia (Tasmania)', 'AU', 'OC', -43.6, 144.6, -40.6, 148.4, 1],
  ['New Zealand', 'NZ', 'OC', -46.7, 166.5, -34.4, 178.6, 4],
]

export const ZONES: Zone[] = ZONE_ROWS.map(
  ([country, cc, continent, s, w, n, e, weight]) => ({
    country, cc, continent, bbox: [s, w, n, e], weight,
  }),
)

const REGION_CONTINENT: Partial<Record<Region, Continent>> = {
  europe: 'EU',
  'north-america': 'NA',
  'south-america': 'SA',
  asia: 'AS',
  africa: 'AF',
  oceania: 'OC',
}

function inRegion(item: { cc: string; continent: Continent }, region: Region) {
  if (region === 'world') return true
  if (region === 'brazil') return item.cc === 'BR'
  return item.continent === REGION_CONTINENT[region]
}

export const citiesIn = (region: Region) => CITIES.filter((c) => inRegion(c, region))
export const zonesIn = (region: Region) => ZONES.filter((z) => inRegion(z, region))

export const REGION_LABELS: Record<Region, string> = {
  world: 'Whole world',
  europe: 'Europe',
  'north-america': 'North & Central America',
  'south-america': 'South America',
  asia: 'Asia',
  africa: 'Africa',
  oceania: 'Oceania',
  brazil: 'Brazil',
}

// Rough outline of Brazil ([lng, lat]), so "Brazil only" doesn't drift into neighbours.
const BRAZIL: [number, number][] = [
  // coast is drawn a bit out to sea on purpose
  [-60.2, 5.2], [-56.5, 1.9], [-54.0, 2.2], [-51.6, 4.4], [-50.0, 2.3], [-48.4, -0.3], [-44.0, -1.9],
  [-41.0, -2.4], [-38.3, -3.2], [-34.7, -5.0], [-34.3, -7.1], [-34.5, -9.0], [-36.5, -11.0],
  [-38.4, -13.5], [-38.5, -17.5], [-39.5, -20.0], [-40.6, -22.3], [-43.2, -23.5], [-45.0, -24.3],
  [-47.6, -25.9], [-48.0, -28.0], [-49.6, -30.9], [-51.6, -32.7], [-53.2, -34.0], [-53.6, -32.6],
  [-55.6, -30.9], [-57.6, -30.2], [-56.0, -28.2], [-55.0, -27.3], [-53.8, -27.1], [-53.7, -26.0],
  [-54.6, -25.6], [-54.3, -24.0], [-55.4, -23.9], [-55.7, -22.6], [-57.9, -22.1], [-58.0, -20.0],
  [-57.8, -19.0], [-58.2, -17.5], [-60.0, -16.3], [-60.2, -13.5], [-61.8, -13.5], [-63.5, -12.5],
  [-65.3, -10.9], [-65.4, -9.7], [-68.0, -10.6], [-70.6, -11.0], [-73.0, -9.4], [-73.9, -7.4],
  [-72.9, -5.2], [-70.0, -4.2], [-69.4, -1.1], [-69.8, 1.0], [-67.3, 2.1], [-66.8, 1.2],
  [-64.0, 1.9], [-63.4, 3.9], [-62.0, 4.2],
]

function inPolygon(lat: number, lng: number, poly: [number, number][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Extra check for regions that are a single country. */
export function insideRegion(region: Region, p: { lat: number; lng: number }) {
  return region !== 'brazil' || inPolygon(p.lat, p.lng, BRAZIL)
}
