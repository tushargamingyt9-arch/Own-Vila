const Story = require('../models/Story');
const User = require('../models/User');

exports.createStory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Media file is required' });
    }

    const mediaType = req.file.mimetype.startsWith('video') ? 'video' : 'image';

    const story = await Story.create({
      user: req.user._id,
      media: {
        url: `/uploads/${req.file.filename}`,
        type: mediaType,
      },
      caption: req.body.caption || '',
    });

    await story.populate('user', 'username avatar fullName');
    res.status(201).json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeedStories = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const storyUsers = [...currentUser.following, req.user._id];

    const stories = await Story.aggregate([
      {
        $match: {
          user: { $in: storyUsers },
          expiresAt: { $gt: new Date() },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$user',
          stories: { $push: '$$ROOT' },
          latestStory: { $first: '$createdAt' },
        },
      },
      { $sort: { latestStory: -1 } },
    ]);

    await User.populate(stories, {
      path: '_id',
      select: 'username avatar fullName',
    });

    const result = stories.map((group) => ({
      user: group._id,
      stories: group.stories,
      hasUnviewed: group.stories.some(
        (story) => !story.viewers.some((v) => v.user?.toString() === req.user._id.toString())
      ),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    const alreadyViewed = story.viewers.some(
      (v) => v.user.toString() === req.user._id.toString()
    );

    if (!alreadyViewed && story.user.toString() !== req.user._id.toString()) {
      story.viewers.push({ user: req.user._id });
      await story.save();
    }

    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserStories = async (req, res) => {
  try {
    const stories = await Story.find({
      user: req.params.userId,
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .populate('user', 'username avatar fullName');

    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
