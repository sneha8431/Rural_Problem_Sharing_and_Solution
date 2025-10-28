import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Chip,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Button,
  TextField,
  IconButton,
  Snackbar,
  Alert,
  Menu,
  MenuItem,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Dialog,
  DialogContent,
  useMediaQuery,
  useTheme,
  Paper,
  Stack
} from '@mui/material';
import {
  ElectricBolt as ElectricityIcon,
  WaterDrop as WaterIcon,
  CleaningServices as SanitationIcon,
  ReportProblem as OtherIcon,
  BrokenImage as BrokenImageIcon,
  ThumbUp as LikeIcon,
  ThumbUpOutlined as LikeOutlineIcon,
  ModeComment as CommentIcon,
  Send as SendIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as ResolvedIcon,
  Build as InProgressIcon,
  Pending as PendingIcon,
  Cancel as RejectedIcon,
  Work as DepartmentIcon,
  AssignmentInd as OfficerIcon,
  LocationOn as LocationIcon,
  CalendarToday as DateIcon,
  Sort as SortIcon,
  Close as CloseIcon,
  NavigateBefore as NavigateBeforeIcon,
  NavigateNext as NavigateNextIcon,
  ZoomIn as ZoomInIcon,
  Dashboard as DashboardIcon,
  BarChart as StatsIcon
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';
import { Carousel } from 'react-responsive-carousel';
import "react-responsive-carousel/lib/styles/carousel.min.css";

const AdminStats = () => {
  const [complaints, setComplaints] = useState([]);
  const [originalComplaints, setOriginalComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [failedMedia, setFailedMedia] = useState({});
  const [newComments, setNewComments] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [visibleComments, setVisibleComments] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [sortOrder, setSortOrder] = useState('recent');
  const [statusFilter, setStatusFilter] = useState('all');
  const [complaintStats, setComplaintStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    inProgress: 0,
    rejected: 0
  });
  const [openMediaModal, setOpenMediaModal] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [showComplaintsList, setShowComplaintsList] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const API_BASE_URL = 'http://localhost:8000/api';

  const fetchComments = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/comments/${complaintId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return data.comments || [];
    } catch (err) {
      console.error('Error fetching comments:', err);
      return [];
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE_URL}/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const processedComplaints = await Promise.all(data.data.map(async complaint => ({
        ...complaint,
        createdBy: complaint.createdBy || { name: 'Unknown User' },
        department: complaint.department || { name: 'Unknown Department' },
        assignedOfficer: complaint.assignedOfficer || { name: 'Unassigned' },
        likes: Array.isArray(complaint.likes) ? complaint.likes : [],
        comments: visibleComments[complaint._id] ? await fetchComments(complaint._id) : [],
        likeCount: complaint.likeCount || 0,
        commentCount: complaint.commentCount || 0,
        likedByUser: complaint.likedByUser || false
      })));

      setOriginalComplaints(processedComplaints);
      applyFiltersAndSorting(processedComplaints, statusFilter, sortOrder);

      // Calculate stats
      const stats = {
        total: processedComplaints.length,
        pending: processedComplaints.filter(c => c.status?.toLowerCase() === 'pending').length,
        resolved: processedComplaints.filter(c => c.status?.toLowerCase() === 'resolved').length,
        inProgress: processedComplaints.filter(c => c.status?.toLowerCase() === 'in progress').length,
        rejected: processedComplaints.filter(c => c.status?.toLowerCase() === 'rejected').length
      };

      setComplaintStats(stats);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.response?.data?.error || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSorting = (complaintsToFilter, filter, order) => {
    let filtered = [...complaintsToFilter];
    
    if (filter !== 'all') {
      filtered = filtered.filter(c => c.status?.toLowerCase() === filter.toLowerCase());
    }

    if (order === 'mostLikes') {
      filtered.sort((a, b) => b.likeCount - a.likeCount);
    } else if (order === 'status') {
      // Sort by status priority: Pending > In Progress > Resolved > Rejected
      const statusOrder = {
        'pending': 1,
        'in progress': 2,
        'resolved': 3,
        'rejected': 4
      };
      
      filtered.sort((a, b) => {
        const aStatus = a.status?.toLowerCase();
        const bStatus = b.status?.toLowerCase();
        
        // First sort by status priority
        if (statusOrder[aStatus] !== statusOrder[bStatus]) {
          return statusOrder[aStatus] - statusOrder[bStatus];
        }
        
        // If same status, sort by most recent
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    } else {
      // Default sort by most recent
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    setComplaints(filtered);
  };

  const handleSortChange = (event, newSortOrder) => {
    if (newSortOrder !== null) {
      setSortOrder(newSortOrder);
      applyFiltersAndSorting(originalComplaints, statusFilter, newSortOrder);
    }
  };

  const handleStatusFilterChange = (newFilter) => {
    setStatusFilter(newFilter);
    setActiveFilter(newFilter);
    applyFiltersAndSorting(originalComplaints, newFilter, sortOrder);
    setShowComplaintsList(true);
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setActiveFilter('all');
    applyFiltersAndSorting(originalComplaints, 'all', sortOrder);
  };

  const toggleComments = async (complaintId) => {
    if (!visibleComments[complaintId]) {
      const comments = await fetchComments(complaintId);
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? { ...c, comments } : c
      ));
    }
    setVisibleComments(prev => ({ ...prev, [complaintId]: !prev[complaintId] }));
  };

  const handleCommentSubmit = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const commentText = newComments[complaintId]?.trim();
      if (!commentText) return;

      await axios.post(`${API_BASE_URL}/comments/${complaintId}`,
        { content: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedComments = await fetchComments(complaintId);
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? { ...c, comments: updatedComments, commentCount: updatedComments.length } : c
      ));
      setNewComments(prev => ({ ...prev, [complaintId]: '' }));
      setSnackbar({ open: true, message: 'Comment added!', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to add comment', severity: 'error' });
    }
  };

  const handleLike = async (complaintId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(
        `${API_BASE_URL}/complaints/${complaintId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedComplaints = complaints.map(c =>
        c._id === complaintId ? {
          ...c,
          likes: data.likes || [],
          likeCount: data.likeCount || c.likeCount,
          likedByUser: data.likedByUser
        } : c
      );

      setOriginalComplaints(updatedComplaints);
      applyFiltersAndSorting(updatedComplaints, statusFilter, sortOrder);
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const renderMediaItem = (media, index, mediaArray) => {
    if (!media?._id) return null;
    const mediaId = media._id.toString();
    if (failedMedia[mediaId]) {
      return (
        <Box sx={{ 
          height: 250,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.palette.grey[100],
          borderRadius: 1
        }}>
          <BrokenImageIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Failed to load media
          </Typography>
        </Box>
      );
    }

    const url = media.url || `${API_BASE_URL}/uploads/${media.filename}`;
    
    return (
      <Box sx={{ 
        height: 250,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.palette.grey[900],
        borderRadius: 1,
        cursor: 'pointer'
      }}>
        {media.mimetype?.startsWith('image/') ? (
          <img
            src={url}
            alt={`Complaint media ${index + 1}`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)'
              }
            }}
            onClick={() => {
              setSelectedMedia(media);
              setCurrentMediaIndex(index);
              setOpenMediaModal(true);
            }}
            onError={() => setFailedMedia(prev => ({ ...prev, [mediaId]: true }))}
          />
        ) : (
          <Box sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'black'
          }}>
            <video
              style={{
                maxWidth: '100%',
                maxHeight: '100%'
              }}
              onClick={() => {
                setSelectedMedia(media);
                setCurrentMediaIndex(index);
                setOpenMediaModal(true);
              }}
              onError={() => setFailedMedia(prev => ({ ...prev, [mediaId]: true }))}
            >
              <source src={url} type={media.mimetype} />
            </video>
          </Box>
        )}
        
        {mediaArray.length > 1 && (
          <Box sx={{
            position: 'absolute',
            bottom: 8,
            right: 8,
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            px: 1,
            borderRadius: 2,
            fontSize: '0.75rem'
          }}>
            {index + 1}/{mediaArray.length}
          </Box>
        )}
        
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            backgroundColor: 'rgba(0,0,0,0.5)',
            borderRadius: '50%',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <ZoomInIcon sx={{ color: 'white', fontSize: '1rem' }} />
        </Box>
      </Box>
    );
  };

  const renderMediaGallery = (mediaArray) => {
    if (!mediaArray || mediaArray.length === 0) return null;
    
    if (mediaArray.length === 1) {
      return (
        <Box sx={{ mb: 2 }}>
          {renderMediaItem(mediaArray[0], 0, mediaArray)}
        </Box>
      );
    }

    return (
      <Box sx={{ 
        position: 'relative',
        borderRadius: 1,
        overflow: 'hidden',
        boxShadow: theme.shadows[1],
        mb: 2
      }}>
        <Carousel
          showArrows={true}
          showStatus={false}
          showThumbs={false}
          infiniteLoop={true}
          renderArrowPrev={(onClickHandler, hasPrev, label) =>
            hasPrev && (
              <IconButton
                onClick={onClickHandler}
                sx={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 2,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.7)'
                  }
                }}
              >
                <NavigateBeforeIcon />
              </IconButton>
            )
          }
          renderArrowNext={(onClickHandler, hasNext, label) =>
            hasNext && (
              <IconButton
                onClick={onClickHandler}
                sx={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 2,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.7)'
                  }
                }}
              >
                <NavigateNextIcon />
              </IconButton>
            )
          }
          renderIndicator={(onClickHandler, isSelected, index, label) => (
            <Box
              component="li"
              onClick={onClickHandler}
              onKeyDown={onClickHandler}
              key={index}
              role="button"
              tabIndex={0}
              sx={{
                width: 8,
                height: 8,
                backgroundColor: isSelected ? 'primary.main' : 'grey.500',
                borderRadius: '50%',
                display: 'inline-block',
                margin: '0 4px',
                cursor: 'pointer',
                opacity: isSelected ? 1 : 0.6,
                transition: 'opacity 0.3s',
                '&:hover': {
                  opacity: 1
                }
              }}
              aria-label={`Slide ${index + 1}`}
            />
          )}
        >
          {mediaArray.map((media, index) => (
            <Box key={media._id || index}>
              {renderMediaItem(media, index, mediaArray)}
            </Box>
          ))}
        </Carousel>
      </Box>
    );
  };

  const getDepartmentIcon = (name) => {
    switch (name?.toLowerCase()) {
      case 'electricity': return <ElectricityIcon />;
      case 'water': return <WaterIcon />;
      case 'sanitation': return <SanitationIcon />;
      default: return <OtherIcon />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'warning';
      case 'resolved': return 'success';
      case 'in progress': return 'info';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const handleMenuOpen = (event, complaint) => {
    setAnchorEl(event.currentTarget);
    setSelectedComplaint(complaint);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedComplaint(null);
  };

  const updateComplaintStatus = async (status) => {
    if (!selectedComplaint) return;
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_BASE_URL}/complaints/${selectedComplaint._id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedComplaints = complaints.map(c =>
        c._id === selectedComplaint._id ? { ...c, status } : c
      );

      setOriginalComplaints(updatedComplaints);
      applyFiltersAndSorting(updatedComplaints, statusFilter, sortOrder);
      setSnackbar({ open: true, message: `Complaint status updated to ${status}`, severity: 'success' });
    } catch (err) {
      console.error('Error updating complaint status:', err);
      setSnackbar({ open: true, message: 'Failed to update status. Please try again.', severity: 'error' });
    } finally {
      handleMenuClose();
    }
  };

  const handleOpenMediaModal = (media) => {
    setSelectedMedia(media);
    setOpenMediaModal(true);
  };

  const handleCloseMediaModal = () => {
    setOpenMediaModal(false);
    setSelectedMedia(null);
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const renderStatusMenu = () => (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleMenuClose}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
    >
      <MenuItem onClick={() => updateComplaintStatus('Pending')}>
        <PendingIcon color="warning" sx={{ mr: 1 }} /> Mark as Pending
      </MenuItem>
      <MenuItem onClick={() => updateComplaintStatus('In Progress')}>
        <InProgressIcon color="info" sx={{ mr: 1 }} /> Mark as In Progress
      </MenuItem>
      <MenuItem onClick={() => updateComplaintStatus('Resolved')}>
        <ResolvedIcon color="success" sx={{ mr: 1 }} /> Mark as Resolved
      </MenuItem>
      <MenuItem onClick={() => updateComplaintStatus('Rejected')}>
        <RejectedIcon color="error" sx={{ mr: 1 }} /> Mark as Rejected
      </MenuItem>
    </Menu>
  );

  const StatCard = ({ title, value, icon, color, filterValue }) => (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 2, 
        borderRadius: 2, 
        minWidth: 120,
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
        border: activeFilter === filterValue ? `2px solid ${theme.palette[color].main}` : '2px solid transparent',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4
        }
      }}
      onClick={() => handleStatusFilterChange(filterValue)}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Avatar sx={{ 
          bgcolor: `${color}.light`, 
          color: `${color}.dark`,
          width: 40,
          height: 40
        }}>
          {icon}
        </Avatar>
        <Box>
          <Typography variant="subtitle2" color="text.secondary">{title}</Typography>
          <Typography variant="h5" fontWeight="bold">{value}</Typography>
        </Box>
      </Stack>
    </Paper>
  );

  if (loading) return (
    <Container sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '80vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      borderRadius: 2
    }}>
      <Box textAlign="center" sx={{ p: 4, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 3 }}>
        <CircularProgress size={60} thickness={4} sx={{ color: 'primary.main' }} />
        <Typography variant="h6" mt={2} color="text.primary">Loading Complaints...</Typography>
      </Box>
    </Container>
  );

  if (error) return (
    <Container sx={{ 
      py: 4,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '50vh'
    }}>
      <Alert severity="error" sx={{ 
        mb: 2,
        width: '100%',
        maxWidth: 600,
        boxShadow: 2
      }}>
        {error}
      </Alert>
      <Button 
        variant="contained" 
        onClick={fetchComplaints}
        sx={{
          mt: 2,
          px: 4,
          py: 1.5,
          fontWeight: 'bold',
          textTransform: 'none',
          borderRadius: 2
        }}
      >
        Retry
      </Button>
    </Container>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header Section */}
      <Box sx={{ 
        mb: 4,
        p: 3,
        borderRadius: 2,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
        boxShadow: 1
      }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" fontWeight="bold" sx={{ 
            display: 'flex', 
            alignItems: 'center',
            color: 'text.primary',
            textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
          }}>
            <DashboardIcon color="primary" sx={{ 
              mr: 2, 
              fontSize: 'inherit',
              filter: 'drop-shadow(1px 1px 1px rgba(0,0,0,0.2))'
            }} />
            Complaint Dashboard
          </Typography>
        </Stack>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard 
              title="Total Complaints" 
              value={complaintStats.total} 
              icon={<StatsIcon />} 
              color="primary"
              filterValue="all"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard 
              title="Pending" 
              value={complaintStats.pending} 
              icon={<PendingIcon />} 
              color="warning"
              filterValue="pending"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard 
              title="In Progress" 
              value={complaintStats.inProgress} 
              icon={<InProgressIcon />} 
              color="info"
              filterValue="in progress"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard 
              title="Resolved" 
              value={complaintStats.resolved} 
              icon={<ResolvedIcon />} 
              color="success"
              filterValue="resolved"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard 
              title="Rejected" 
              value={complaintStats.rejected} 
              icon={<RejectedIcon />} 
              color="error"
              filterValue="rejected"
            />
          </Grid>
        </Grid>
      </Box>

      {/* Complaints List Section */}
      {(showComplaintsList || complaints.length > 0) && (
        <Box sx={{ mt: 4 }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row', 
            justifyContent: 'space-between', 
            alignItems: isMobile ? 'flex-start' : 'center', 
            mb: 4, 
            gap: 2 
          }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              {activeFilter === 'all' ? 'All Complaints' : `${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} Complaints`}
              <Button 
                variant="outlined" 
                size="small" 
                onClick={resetFilters}
                sx={{ ml: 2 }}
              >
                Clear Filter
              </Button>
            </Typography>
            
            <ToggleButtonGroup
              value={sortOrder}
              exclusive
              onChange={handleSortChange}
              aria-label="sort order"
              size="small"
              sx={{ ml: isMobile ? 0 : 'auto' }}
            >
              <ToggleButton value="status" aria-label="sort by status">
                <SortIcon sx={{ mr: 1 }} />
                By Status
              </ToggleButton>
              <ToggleButton value="mostLikes" aria-label="sort by most likes">
                <SortIcon sx={{ mr: 1 }} />
                Most Likes
              </ToggleButton>
              <ToggleButton value="recent" aria-label="sort by recent">
                <SortIcon sx={{ mr: 1 }} />
                Most Recent
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {renderStatusMenu()}

          <Grid container spacing={3}>
            {complaints.map((complaint) => (
              <Grid item xs={12} sm={6} md={4} key={complaint._id}>
                <Card elevation={3} sx={{ 
                  borderRadius: 2,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  }
                }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Header Section */}
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start', 
                      mb: 2 
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ 
                          bgcolor: 'primary.main', 
                          width: 40, 
                          height: 40,
                          color: 'white'
                        }}>
                          {getDepartmentIcon(complaint.department?.name)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ 
                            fontWeight: 'bold', 
                            lineHeight: 1.2,
                            wordBreak: 'break-word'
                          }}>
                            {complaint.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{complaint._id.toString().slice(-6).toUpperCase()}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Chip
                          label={complaint.status}
                          color={getStatusColor(complaint.status)}
                          sx={{ 
                            fontWeight: 'bold', 
                            mr: 1,
                            fontSize: '0.7rem',
                            height: 24
                          }}
                        />
                        <IconButton 
                          onClick={(e) => handleMenuOpen(e, complaint)}
                          size="small"
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Media Carousel */}
                    {complaint.media?.length > 0 && renderMediaGallery(complaint.media)}

                    {/* Description */}
                    <Typography variant="body2" paragraph sx={{ 
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      wordBreak: 'break-word'
                    }}>
                      {complaint.description}
                    </Typography>

                    {/* Details Chips */}
                    <Box sx={{ 
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      mb: 2
                    }}>
                      <Chip
                        icon={<LocationIcon fontSize="small" />}
                        label={complaint.location || 'No location'}
                        variant="outlined"
                        size="small"
                        sx={{ maxWidth: '100%' }}
                      />
                      <Chip
                        icon={<DepartmentIcon fontSize="small" />}
                        label={complaint.department?.name || 'No department'}
                        variant="outlined"
                        size="small"
                        sx={{ maxWidth: '100%' }}
                      />
                      <Chip
                        icon={<OfficerIcon fontSize="small" />}
                        label={complaint.assignedOfficer?.name || 'Unassigned'}
                        variant="outlined"
                        size="small"
                        sx={{ maxWidth: '100%' }}
                      />
                      <Chip
                        icon={<DateIcon fontSize="small" />}
                        label={format(new Date(complaint.createdAt), 'MMM dd')}
                        variant="outlined"
                        size="small"
                      />
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    {/* Actions Section */}
                    <Box sx={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mt: 1
                    }}>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Button
                          startIcon={complaint.likedByUser ? <LikeIcon color="primary" fontSize="small" /> : <LikeOutlineIcon fontSize="small" />}
                          onClick={() => handleLike(complaint._id)}
                          variant={complaint.likedByUser ? 'contained' : 'outlined'}
                          size="small"
                          sx={{ 
                            minWidth: 0,
                            px: 1,
                            '& .MuiButton-startIcon': { margin: 0 }
                          }}
                        >
                          {complaint.likeCount}
                        </Button>
                        <Button
                          startIcon={<CommentIcon fontSize="small" />}
                          onClick={() => toggleComments(complaint._id)}
                          variant={visibleComments[complaint._id] ? 'contained' : 'outlined'}
                          size="small"
                          sx={{ 
                            minWidth: 0,
                            px: 1,
                            '& .MuiButton-startIcon': { margin: 0 }
                          }}
                        >
                          {complaint.commentCount}
                        </Button>
                      </Box>
                    </Box>

                    {/* Comments Section */}
                    {visibleComments[complaint._id] && (
                      <Box sx={{ 
                        mt: 2,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        pt: 2
                      }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Comments ({complaint.commentCount})
                        </Typography>

                        {complaint.comments.length > 0 ? (
                          <List sx={{ 
                            maxHeight: 150, 
                            overflow: 'auto', 
                            mb: 1,
                            bgcolor: 'background.paper',
                            borderRadius: 1,
                            p: 0
                          }}>
                            {complaint.comments.map((comment, index) => (
                              <ListItem 
                                key={index} 
                                sx={{ 
                                  py: 0.5,
                                  px: 1,
                                  '&:not(:last-child)': {
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                  }
                                }}
                              >
                                <ListItemAvatar sx={{ minWidth: 32 }}>
                                  <Avatar sx={{ 
                                    width: 24, 
                                    height: 24, 
                                    fontSize: '0.75rem',
                                    bgcolor: 'primary.main',
                                    color: 'white'
                                  }}>
                                    {comment.author?.name?.[0]?.toUpperCase() || 'U'}
                                  </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                  primary={
                                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                      {comment.author?.name || 'Unknown User'}
                                    </Typography>
                                  }
                                  secondary={
                                    <>
                                      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                                        {comment.content}
                                      </Typography>
                                      <Typography variant="caption" display="block">
                                        {format(new Date(comment.createdAt), 'MMM dd, h:mm a')}
                                      </Typography>
                                    </>
                                  }
                                  sx={{ my: 0 }}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ 
                            mb: 1, 
                            fontStyle: 'italic',
                            textAlign: 'center'
                          }}>
                            No comments yet
                          </Typography>
                        )}

                        <Box sx={{ 
                          display: 'flex', 
                          gap: 1, 
                          alignItems: 'center', 
                          mt: 1 
                        }}>
                          <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            placeholder="Add a comment..."
                            value={newComments[complaint._id] || ''}
                            onChange={(e) => setNewComments(prev => ({
                              ...prev,
                              [complaint._id]: e.target.value
                            }))}
                            onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit(complaint._id)}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 20,
                                backgroundColor: 'background.paper'
                              }
                            }}
                          />
                          <IconButton
                            onClick={() => handleCommentSubmit(complaint._id)}
                            disabled={!newComments[complaint._id]?.trim()}
                            color="primary"
                            size="small"
                            sx={{ 
                              bgcolor: 'primary.main',
                              color: 'primary.contrastText',
                              '&:hover': {
                                bgcolor: 'primary.dark'
                              },
                              '&:disabled': {
                                bgcolor: 'action.disabledBackground'
                              }
                            }}
                          >
                            <SendIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Media Modal */}
      <Dialog
        open={openMediaModal}
        onClose={handleCloseMediaModal}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            overflow: 'hidden',
            maxWidth: '90vw',
            maxHeight: '90vh'
          }
        }}
      >
        <DialogContent sx={{ 
          p: 0, 
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%'
        }}>
          <IconButton
            onClick={handleCloseMediaModal}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              zIndex: 2,
              color: 'white',
              backgroundColor: 'rgba(0,0,0,0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0,0,0,0.7)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
          
          {selectedComplaint?.media?.length > 1 && (
            <>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentMediaIndex(prev => 
                    prev === 0 ? selectedComplaint.media.length - 1 : prev - 1
                  );
                  setSelectedMedia(selectedComplaint.media[currentMediaIndex]);
                }}
                sx={{
                  position: 'absolute',
                  left: 8,
                  top: '50%',
                  zIndex: 2,
                  color: 'white',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.7)'
                  }
                }}
              >
                <NavigateBeforeIcon />
              </IconButton>
              
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentMediaIndex(prev => 
                    prev === selectedComplaint.media.length - 1 ? 0 : prev + 1
                  );
                  setSelectedMedia(selectedComplaint.media[currentMediaIndex]);
                }}
                sx={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  zIndex: 2,
                  color: 'white',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.7)'
                  }
                }}
              >
                <NavigateNextIcon />
              </IconButton>
              
              <Box sx={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: 'white',
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                fontSize: '0.875rem',
                zIndex: 2
              }}>
                {currentMediaIndex + 1} / {selectedComplaint.media.length}
              </Box>
            </>
          )}
          
          {selectedMedia && (
            selectedMedia.mimetype?.startsWith('image/') ? (
              <img
                src={selectedMedia.url || `${API_BASE_URL}/uploads/${selectedMedia.filename}`}
                alt="Complaint media"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain'
                }}
              />
            ) : (
              <video
                controls
                autoPlay
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%'
                }}
              >
                <source 
                  src={selectedMedia.url || `${API_BASE_URL}/uploads/${selectedMedia.filename}`} 
                  type={selectedMedia.mimetype} 
                />
              </video>
            )
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AdminStats;