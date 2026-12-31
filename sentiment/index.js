require('dotenv').config();
const express = require('express');
const axios = require('axios');
const logger = require('./logger');
const expressPino = require('express-pino-logger')({ logger });

// Task 1: Import Natural library
const natural = require('natural');

// Task 2: Initialize Express server
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(expressPino);

// Task 3: Create POST /sentiment endpoint
app.post('/sentiment', async (req, res) => {

    // Task 4: Extract sentence parameter
    const { sentence } = req.body;

    if (!sentence) {
        logger.error('No sentence provided');
        return res.status(400).json({ error: 'No sentence provided' });
    }

    // Initialize sentiment analyzer
    const Analyzer = natural.SentimentAnalyzer;
    const stemmer = natural.PorterStemmer;
    const analyzer = new Analyzer("English", stemmer, "afinn");

    // Perform sentiment analysis
    try {
        const analysisResult = analyzer.getSentiment(sentence.split(' '));

        let sentiment = "neutral";

        // Task 5: Set sentiment based on score
        if (analysisResult < 0) {
            sentiment = "negative";
        } else if (analysisResult >= 0 && analysisResult <= 0.33) {
            sentiment = "neutral";
        } else {
            sentiment = "positive";
        }

        // Logging the result
        logger.info(`Sentiment analysis result: ${analysisResult}`);

        // Task 6: Return successful response
        res.status(200).json({
            sentimentScore: analysisResult,
            sentiment: sentiment
        });

    } catch (error) {
        logger.error(`Error performing sentiment analysis: ${error}`);

        // Task 7: Return error response
        res.status(500).json({
            message: 'Error performing sentiment analysis'
        });
    }
});

app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
});