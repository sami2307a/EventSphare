import Exhibitor from "../models/Exhibitor.js";

export const getExhibitorProfile = async (req, res) => {
  try {
    const profile = await Exhibitor.findOne({ userId: req.user.id });

    if (!profile) {
      return res.json({
        companyName: "",
        contactEmail: "",
        contactPhone: "",
        description: "",
        logo: "",
      });
    }

    res.json(profile);
  } catch (err) {
    console.error("Fetch profile error:", err);
    res.status(500).json({ message: "Could not fetch profile" });
  }
};

export const updateExhibitorProfile = async (req, res) => {
  try {
    let profile = await Exhibitor.findOne({ userId: req.user.id });

    if (!profile) {
      profile = new Exhibitor({ userId: req.user.id });
    }

    profile.companyName = req.body.companyName || profile.companyName;
    profile.contactEmail = req.body.contactEmail || profile.contactEmail;
    profile.contactPhone = req.body.contactPhone || profile.contactPhone;
    profile.description = req.body.description || profile.description;

    if (req.file) {
      profile.logo = req.file.filename;
    }

    await profile.save();

    res.json({ message: "Profile updated", profile });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Could not update profile" });
  }
};
