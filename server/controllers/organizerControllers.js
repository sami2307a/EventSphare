const Expo = require("../models/Expo");
const Booth = require("../models/Booth");

// GET /api/organizer/stats
exports.getStats = async (req, res) => {
  try {
    // 1️⃣ Organizer ke expos fetch karo aur nested arrays populate karo
    const organizerExpos = await Expo.find({ organizer: req.user.id })
      .populate("exhibitors", "_id name email companyName")
      .populate("exhibitorRequests", "_id userId name email companyName")
      .populate("visitors", "_id name email")
      .select("exhibitors exhibitorRequests visitors booths title");

    // 2️⃣ Expos count
    const exposCount = organizerExpos.length;

    // 3️⃣ Approved & pending exhibitors count aur arrays
    let approvedExhibitorsCount = 0;
    let pendingExhibitorsCount = 0;
    const approvedExhibitors = [];
    const pendingExhibitors = [];

    organizerExpos.forEach((expo) => {
      // Approved
      approvedExhibitorsCount += expo.exhibitors?.length || 0;
      expo.exhibitors?.forEach((ex) => {
        approvedExhibitors.push({
          _id: ex._id,
          name: ex.name,
          email: ex.email,
          companyName: ex.companyName,
          expoTitle: expo.title,
          expoId: expo._id,
        });
      });

      // Pending
      pendingExhibitorsCount += expo.exhibitorRequests?.length || 0;
      expo.exhibitorRequests?.forEach((req) => {
        pendingExhibitors.push({
          _id: req._id,
          userId: req.userId,
          name: req.name || req.email,
          email: req.email,
          companyName: req.companyName,
          expoTitle: expo.title,
          expoId: expo._id,
        });
      });
    });

    // 4️⃣ Visitors count
    let visitorsCount = 0;
    organizerExpos.forEach((expo) => {
      visitorsCount += expo.visitors?.length || 0;
    });

    // 5️⃣ Booths count
    const expoIds = organizerExpos.map((expo) => expo._id);
    const boothsCount = await Booth.countDocuments({ expo: { $in: expoIds } });

    // 6️⃣ Response
    res.json({
      expos: exposCount,
      approvedExhibitorsCount,
      pendingExhibitorsCount,
      visitorsCount,
      boothsCount,
      approvedExhibitors,
      pendingExhibitors,
    });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
