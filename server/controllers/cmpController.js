import Complaint from "../models/Complaint.js";


export const fetchallcomplaints=async (req, res) => {
    try{
        const { departmentId } = req.params;
        const complaints = await Complaint.find({ department: departmentId }).sort({ likes: -1 });
        res.status(200).json(complaints);
    }catch(error){
        res.status(500).json({ message: "Error fetching complaints", error: error.message });
    }
}