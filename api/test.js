// api/test.js - Simple test endpoint
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  
  res.status(200).json({
    message: 'API is working!',
    timestamp: new Date().toISOString(),
    endpoint: '/api/availability',
    usage: 'Add ?start_date=2024-01-01&end_date=2024-01-07'
  });
};