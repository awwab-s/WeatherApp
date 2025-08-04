export default async function handler(req, res) {
  const { endPoint, city } = req.query;

  const API_KEY = process.env.OPENWEATHER_API_KEY;

  const apiURL = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    const response = await fetch(apiURL);
    const data = await response.json();
    console.log('Weather data fetched:', data);
    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching weather data:', error);
    res.status(500).json({ error: 'Error fetching weather data' });
  }
}