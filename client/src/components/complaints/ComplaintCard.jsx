import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';

const ComplaintCard = ({ complaint, onUpvote, user }) => {
  const hasUpvoted = user && complaint.upvotes.includes(user._id);
  
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    under_review: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-purple-100 text-purple-800',
    resolved: 'bg-green-100 text-green-800'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold">{complaint.title}</h3>
        <span className={`text-xs px-2 py-1 rounded-full ${statusColors[complaint.status]}`}>
          {complaint.status.replace('_', ' ')}
        </span>
      </div>
      
      <p className="text-gray-600 mb-3">{complaint.description}</p>
      
      <div className="flex flex-wrap gap-2 mb-3">
        {complaint.media?.map((media, index) => (
          <img 
            key={index}
            src={media}
            alt={`Complaint media ${index}`}
            className="w-16 h-16 object-cover rounded"
          />
        ))}
      </div>
      
      <div className="flex justify-between items-center">
        <Button 
          onClick={() => onUpvote(complaint._id)}
          className={hasUpvoted ? 'bg-blue-600 text-white' : ''}
          size="sm"
        >
          👍 {complaint.upvotes.length}
        </Button>
        
        <div className="text-sm text-gray-500">
          <span className="bg-gray-100 px-2 py-1 rounded mr-2">{complaint.category}</span>
          <span>{complaint.location}</span>
        </div>
      </div>
      
      <Link to={`/complaints/${complaint._id}`} className="block mt-3 text-blue-600 hover:underline">
        View Details
      </Link>
    </motion.div>
  );
};

export default ComplaintCard;