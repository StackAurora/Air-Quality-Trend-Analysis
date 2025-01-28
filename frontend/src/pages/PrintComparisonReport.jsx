import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts'
import { useState, useEffect } from 'react'
import { generateLlmComparisonReport } from '../api'

const fmtPM = (v) => (v == null || isNaN(v) ? "-" : `${Number(v).toFixed(2)} µg/m³`)

export default function PrintComparisonReport() {
    const location = useLocation()
    const navigate = useNavigate()

    // Get comparison data from navigation state
    const comparisonData = location.state?.comparisonData
    const chartData = location.state?.chartData
    const cities = location.state?.cities
    const periodDays = location.state?.periodDays
    const showCombined = location.state?.showCombined

    // LLM Report state
    const [llmReport, setLlmReport] = useState(null)
    const [isGeneratingReport, setIsGeneratingReport] = useState(false)
    const [reportError, setReportError] = useState(null)

    // If no data, redirect back to workspace
    if (!comparisonData) {
        navigate('/workspace')
        return null
    }

    // Function to call the backend endpoint for LLM report generation
    const generateLlmReport = async () => {
        setIsGeneratingReport(true)
        setReportError(null)
        
        try {
            const reportPayload = {
                comparisonData,
                chartData,
                cities,
                periodDays,
                showCombined
            }
            
            const response = await generateLlmComparisonReport(reportPayload)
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

    // Function to calculate deviation table data
    const getDeviationTableData = (cityData, cityName) => {
        if (!cityData || !comparisonData.byCity[cityName]) return []

        const averagePM25 = comparisonData.byCity[cityName].mean_pm25

        return cityData.map((entry, index) => {
            const deviation = entry.pm25 - averagePM25
            return {
                day: `Day ${index + 1}`,
                pm25: entry.pm25,
                deviation: deviation,
                deviationFormatted: `${deviation >= 0 ? '+' : ''}${deviation.toFixed(2)} µg/m³`
            }
        })
    }

    return (
