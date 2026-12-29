import { buildReport } from '../services/reportService.js';

export async function getReport(req, res) {
  res.json(await buildReport(req.filters));
}
