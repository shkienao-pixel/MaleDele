import { useState, useEffect } from 'react'
import * as Location from 'expo-location'
import { CITIES } from '@/constants'
import type { City } from '@/constants'

// 各城市中心坐标
const CITY_COORDS: Record<City, { lat: number; lng: number }> = {
  Sydney:    { lat: -33.8688, lng: 151.2093 },
  Melbourne: { lat: -37.8136, lng: 144.9631 },
}

function distanceKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function nearestCity(lat: number, lng: number): City {
  let nearest: City = CITIES[0]
  let minDist = Infinity
  for (const city of CITIES) {
    const d = distanceKm(lat, lng, CITY_COORDS[city].lat, CITY_COORDS[city].lng)
    if (d < minDist) { minDist = d; nearest = city }
  }
  return nearest
}

type LocationStatus = 'detecting' | 'granted' | 'denied'

interface UseCityResult {
  city: City
  setCity: (c: City) => void
  locationStatus: LocationStatus
}

export function useCity(fallback: City = 'Sydney'): UseCityResult {
  const [city, setCity] = useState<City>(fallback)
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('detecting')

  useEffect(() => {
    let cancelled = false

    async function detect() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync()
        if (cancelled) return

        if (status !== 'granted') {
          setLocationStatus('denied')
          return
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        })
        if (cancelled) return

        const detected = nearestCity(loc.coords.latitude, loc.coords.longitude)
        setCity(detected)
        setLocationStatus('granted')
      } catch {
        if (!cancelled) setLocationStatus('denied')
      }
    }

    detect()
    return () => { cancelled = true }
  }, [])

  return { city, setCity, locationStatus }
}
