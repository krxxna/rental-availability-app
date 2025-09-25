const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

// Enable CORS for Shopify
app.use(cors({
  origin: ['https://*.myshopify.com', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());

// Availability check endpoint
app.get('/', async (req, res) => {
  try {
    console.log('Received request:', req.query);
    
    const { 
      product = 'HOT/00239', 
      size = '39', 
      color = 'yellow', 
      start_date, 
      end_date 
    } = req.query;

    // Validate required fields
    if (!start_date || !end_date) {
      return res.json({
        success: false,
        error: 'Missing start_date or end_date'
      });
    }

    // Format dates for your API (dd/MM/yyyy hh:mm tt)
    const formatDate = (dateString) => {
      try {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        const hours = '12';
        const minutes = '00';
        const ampm = 'AM';
        
        return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
      } catch (error) {
        return '01/01/2024 12:00 AM'; // Fallback date
      }
    };

    const formattedStartDate = formatDate(start_date);
    const formattedEndDate = formatDate(end_date);

    // Build API URL
    const apiUrl = `https://billing.rentinvoice.in/api/Check?branchid=1635&mbranchid=1635&date=${encodeURIComponent(formattedStartDate)}&todate=${encodeURIComponent(formattedEndDate)}&product=${product}&size=${size}&color=${color}&type=rent`;

    console.log('Calling API:', apiUrl);

    // Call your rental API
    const response = await axios.get(apiUrl, {
      timeout: 10000 // 10 second timeout
    });

    console.log('API Response:', response.data);

    // Return formatted response
    res.json({
      success: true,
      available: response.data.available || false,
      message: response.data.message || 'Availability checked successfully',
      rawData: response.data // Include full response for debugging
    });

  } catch (error) {
    console.error('API Error:', error.message);
    
    res.json({
      success: false,
      available: false,
      error: 'Availability check failed',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Rental Availability API',
    timestamp: new Date().toISOString()
  });
});

// Vercel serverless function handler
module.exports = app;