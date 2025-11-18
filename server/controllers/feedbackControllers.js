import Feedback from "../models/Feedback.js";

// Submit feedback
export const submitFeedback = async (req, res) => {
  try {
    const { expoId, feedback } = req.body;

    if (!expoId || !feedback) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Use logged-in user info from protect middleware
    const userId = {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    };

    const newFeedback = await Feedback.create({ expoId, feedback, userId });

    res.status(201).json({ message: "Feedback submitted", newFeedback });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all feedbacks for an expo
export const getFeedbacks = async (req, res) => {
  try {
    const { expoId } = req.params;
    const feedbacks = await Feedback.find({ expoId }).sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete feedback
export const deleteFeedback = async (req, res) => {
  try {
    const { feedbackId } = req.params;

    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });

    // Only the owner can delete
    if (feedback.userId.id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this feedback" });
    }

    await feedback.deleteOne();
    res.json({ message: "Feedback deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
