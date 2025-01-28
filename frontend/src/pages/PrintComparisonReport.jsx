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
        <div className="min-h-screen bg-gray-50 print:bg-white w-screen">
            {/* Header - Only visible on screen */}
            <div className="bg-gradient-to-r from-cyan-600 to-purple-600 text-white p-6 print:hidden">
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
                            <p className="text-cyan-100 text-lg">City Comparison Report</p>
                        </div>
                        <button
                            onClick={handlePrint}
                            className="px-6 py-3 bg-white text-cyan-600 hover:bg-gray-100 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
                        >
                            <span>📄</span>
                            <span>Download Report</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Report Content */}
            <div className="w-full max-w-7xl mx-auto p-6 print:p-0 print:max-w-none print:bg-white">
                {/* ===== PAGE 1: Cover + Executive Summary + Detailed Statistics ===== */}
