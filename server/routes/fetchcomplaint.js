import express from 'express';
import { fetchallcomplaints } from '../controllers/cmpController.js';

const cmpRouter= express.Router();
cmpRouter.get('/fetchcomplaint/:departmentId', fetchallcomplaints);
export default cmpRouter;