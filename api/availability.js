// api/availability.js - Vercel Serverless Function
const axios = require('axios');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('📨 Received request query:', req.query);
    
    const { 
      product = 'HOT/00239', 
      size = '39', 
      color = 'yellow', 
      start_date, 
      end_date 
    } = req.query;

    // Validate required fields
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'Missing start_date or end_date parameters'
      });
    }

    // Format dates for your API (dd/MM/yyyy hh:mm tt)
    const formatDate = (dateString) => {
      try {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year} 12:00 AM`;
      } catch (error) {
        return '01/01/2024 12:00 AM';
      }
    };

    const formattedStartDate = formatDate(start_date);
    const formattedEndDate = formatDate(end_date);

    // Build API URL
    const apiUrl = `https://billing.rentinvoice.in/api/Check?branchid=1635&mbranchid=1635&date=${encodeURIComponent(formattedStartDate)}&todate=${encodeURIComponent(formattedEndDate)}&product=${product}&size=${size}&color=${color}&type=rent`;

    console.log('🔗 Calling external API:', apiUrl);

    // Call your rental API with timeout
    const response = await axios.get(apiUrl, {
      timeout: 10000
    });

    console.log('✅ External API response:', response.data);

    // Return success response
    res.status(200).json({
      success: true,
      available: response.data.available || false,
      message: response.data.message || 'Availability checked successfully',
      requestedDates: {
        start: start_date,
        end: end_date
      },
      rawData: response.data
    });

  } catch (error) {
    console.error('❌ API Error:', error.message);
    
    // Return error response
    res.status(500).json({
      success: false,
      available: false,
      error: 'Availability check failed',
      message: error.message,
      suggestion: 'Please check your parameters and try again'
    });
  }
};