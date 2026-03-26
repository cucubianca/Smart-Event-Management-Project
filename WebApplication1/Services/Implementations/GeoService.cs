using System;
using WebApplication1.Services.Interfaces;

namespace WebApplication1.Services.Implementations
{
    public class GeoService : IGeoService
    {
        public double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        {
            //harvesine formula for computing great‑circle distance 
            //between two points on Earth based on their latitude and longitude.
            double R = 6371e3; // radius of the earth in meters
            double φ1 = lat1 * Math.PI / 180;
            double φ2 = lat2 * Math.PI / 180;
            double Δφ = (lat2 - lat1) * Math.PI / 180;
            double Δλ = (lon2 - lon1) * Math.PI / 180;

            double a = Math.Sin(Δφ / 2) * Math.Sin(Δφ / 2) +
                       Math.Cos(φ1) * Math.Cos(φ2) *
                       Math.Sin(Δλ / 2) * Math.Sin(Δλ / 2);

            double c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));

            return R * c; // distance in meters
        }
    }
}
