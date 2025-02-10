import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts'
import { useState, useEffect } from 'react'
import { generateLlmForecastReport } from '../api'

const fmtPM = (v) => (v == null || isNaN(v) ? "-" : `${Number(v).toFixed(2)} µg/m³`)

export default function PrintForecastReport() {
    const location = useLocation()
    const navigate = useNavigate()

    // Get forecast data from navigation state
    const forecastData = location.state?.forecastData
    const chartData = location.state?.chartData
    const cities = location.state?.cities
    const horizonDays = location.state?.horizonDays
    const trainDays = location.state?.trainDays
    const showCI = location.state?.showCI
    const showCombined = location.state?.showCombined
    const selectedModel = location.state?.selectedModel

    // LLM Report state
    const [llmReport, setLlmReport] = useState(null)
    const [isGeneratingReport, setIsGeneratingReport] = useState(false)
    const [reportError, setReportError] = useState(null)

    // If no data, redirect back to workspace
    if (!forecastData) {
        navigate('/workspace')
        return null
    }

    // Function to call the backend endpoint for LLM report generation
    const generateLlmReport = async () => {
        setIsGeneratingReport(true)
        setReportError(null)
        
        try {
            const reportPayload = {
                forecastData,
                chartData,
                cities,
                horizonDays,
                trainDays,
                showCI,
                showCombined,
                selectedModel
            }
            
            const response = await generateLlmForecastReport(reportPayload)
            setLlmReport(response)
        } catch (error) {
            console.error('Error generating LLM report:', error)
            setReportError(error.response?.data?.detail || 'Failed to generate LLM report')
        } finally {
            setIsGeneratingReport(false)
        }
    }

    // Generate LLM report when component mounts
    useEffect(() => {
        generateLlmReport()
    }, [])

    const handlePrint = () => {
        window.print()
    }

    const handleBack = () => {
        navigate('/workspace')
    }

    // Generate current date
    const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    // Get individual charts data
    const individualCharts = chartData?.individual ? Object.entries(chartData.individual) : []
    
    // Debug: Log the data structure
    console.log('🔍 PrintForecastReport Debug:')
    console.log('  chartData:', chartData)
    console.log('  chartData.individual:', chartData?.individual)
    console.log('  individualCharts:', individualCharts)
    console.log('  forecastData:', forecastData)

    // Function to calculate forecast table data
    const getForecastTableData = (cityData, cityName) => {
        if (!cityData || !Array.isArray(cityData) || cityData.length === 0 || !forecastData.summary[cityName]) return []

        const averageForecast = forecastData.summary[cityName].mean_yhat

        return cityData.map((entry, index) => {
            const deviation = entry.yhat - averageForecast
            
            // Format the timestamp to show day and time
            let timeLabel = `Day ${index + 1}`;
            if (entry.ts) {
                try {
                    const date = new Date(entry.ts);
                    const dayNumber = Math.floor(index / 24) + 1;
                    const hour = date.getHours();
                    const ampm = hour >= 12 ? 'PM' : 'AM';
                    const hour12 = hour % 12 || 12;
                    const timeStr = `${hour12}:${date.getMinutes().toString().padStart(2, '0')} ${ampm}`;
                    timeLabel = `Day ${dayNumber} @ ${timeStr}`;
                } catch (e) {
                    // Fallback to original format if timestamp parsing fails
                    timeLabel = `Day ${index + 1}`;
                }
            }
            
            return {
                day: timeLabel,
                forecast: entry.yhat,
                lowerBound: entry.yhat_lower || entry.yhat,
                upperBound: entry.yhat_upper || entry.yhat,
                deviation: deviation,
                deviationFormatted: `${deviation >= 0 ? '+' : ''}${deviation.toFixed(2)} µg/m³`
            }
        })
    }

    // Get model display name
    const getModelDisplayName = (model) => {
        const models = {
            'sarimax': 'SARIMAX (Fast, Lightweight)',
            'prophet': 'Prophet (Heavy, Powerful)'
        }
        return models[model] || 'Unknown Model'
    }

    return (
        <div className="min-h-screen bg-gray-50 print:bg-white w-screen">
            {/* Header - Only visible on screen */}
            <div className="bg-gradient-to-r from-green-600 to-cyan-600 text-white p-6 print:hidden">
                <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={handleBack}
                            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm flex items-center space-x-2"
                        >
                            <span>←</span>
                            <span>Back to Workspace</span>
                        </button>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <h1 className="text-3xl font-bold">AirSense</h1>
                            <p className="text-green-100 text-lg">AI Forecast Report</p>
                        </div>
                        <button
                            onClick={handlePrint}
                            className="px-6 py-3 bg-white text-green-600 hover:bg-gray-100 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
