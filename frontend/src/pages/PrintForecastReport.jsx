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
