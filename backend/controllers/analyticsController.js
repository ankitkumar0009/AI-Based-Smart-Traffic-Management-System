const db = require('../config/db');
const logger = require('../config/logger');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { parse } = require('json2csv');

exports.getAnalytics = async (req, res) => {
    try {
        const [vehicleCount] = await db.execute('SELECT COUNT(*) as count FROM Vehicles');
        const [signalCount] = await db.execute('SELECT COUNT(*) as count FROM traffic_signals WHERE status = "Green"');
        const [accidents] = await db.execute('SELECT COUNT(*) as count FROM accident_reports WHERE DATE(reported_at) = CURDATE()');
        const [aiPreds] = await db.execute('SELECT * FROM AI_predictions ORDER BY prediction_time DESC LIMIT 5');

        res.json({
            totalVehicles: vehicleCount[0].count,
            activeSignals: signalCount[0].count,
            accidentsToday: accidents[0].count,
            predictions: aiPreds,
            averageSpeed: Math.floor(Math.random() * (60 - 20 + 1) + 20) // Mock avg speed
        });
    } catch (error) {
        logger.error(`getAnalytics Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getReports = async (req, res) => {
    try {
        const [reports] = await db.execute('SELECT * FROM Reports ORDER BY generated_at DESC LIMIT 10');
        res.json(reports);
    } catch (error) {
        logger.error(`getReports Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.exportReport = async (req, res) => {
    try {
        const { format } = req.query; // pdf, csv, excel

        // Fetch mock data for report
        const [trafficData] = await db.execute('SELECT signal_id, density_level, vehicle_count, recorded_at FROM traffic_history ORDER BY recorded_at DESC LIMIT 100');

        if (format === 'pdf') {
            const doc = new PDFDocument();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename=TrafficReport.pdf');
            
            doc.pipe(res);
            doc.fontSize(20).text('AI Smart Traffic Management - System Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Generated At: ${new Date().toLocaleString()}`);
            doc.moveDown();
            
            trafficData.forEach(row => {
                doc.text(`Signal: ${row.signal_id} | Density: ${row.density_level} | Count: ${row.vehicle_count} | Time: ${row.recorded_at}`);
            });
            
            doc.end();

        } else if (format === 'csv') {
            const csv = parse(trafficData);
            res.header('Content-Type', 'text/csv');
            res.attachment('TrafficReport.csv');
            return res.send(csv);

        } else if (format === 'excel') {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Traffic Data');
            
            worksheet.columns = [
                { header: 'Signal ID', key: 'signal_id', width: 10 },
                { header: 'Density Level', key: 'density_level', width: 15 },
                { header: 'Vehicle Count', key: 'vehicle_count', width: 15 },
                { header: 'Recorded At', key: 'recorded_at', width: 30 }
            ];
            
            worksheet.addRows(trafficData);
            
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=TrafficReport.xlsx');
            
            await workbook.xlsx.write(res);
            res.end();
            
        } else {
            res.status(400).json({ message: 'Invalid format. Choose pdf, csv, or excel.' });
        }
        
    } catch (error) {
        logger.error(`exportReport Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
