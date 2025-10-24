// Comprehensive Couple Poses Database
const POSES_DATA = [
    // ROMANTIC POSES
    {
        id: 1,
        title: "Classic Embrace",
        category: "romantic",
        difficulty: "easy",
        location: "any",
        props: "none",
        duration: "2-3 minutes",
        description: "A timeless romantic pose where partners hold each other close, creating an intimate and loving atmosphere perfect for engagement or anniversary photos.",
        instructions: [
            "Stand facing each other, about arm's length apart",
            "Partner 1 wraps arms around Partner 2's waist",
            "Partner 2 places arms around Partner 1's neck or shoulders",
            "Look into each other's eyes or rest foreheads together",
            "Keep bodies close but relaxed"
        ],
        tips: [
            "Maintain soft, natural expressions",
            "Try slight variations in hand placement",
            "Experiment with different eye contact levels",
            "Keep shoulders relaxed and down"
        ]
    },
    {
        id: 2,
        title: "Forehead Touch",
        category: "romantic",
        difficulty: "easy",
        location: "any",
        props: "none",
        duration: "1-2 minutes",
        description: "An intimate pose where partners touch foreheads, creating a tender moment that captures deep connection and love.",
        instructions: [
            "Stand close together facing each other",
            "Gently place foreheads together",
            "Close eyes or maintain soft eye contact",
            "Hands can rest on each other's arms or waist",
            "Breathe together and relax into the moment"
        ],
        tips: [
            "Keep the touch gentle and natural",
            "Try with eyes closed for intimacy",
            "Vary hand positions for different feels",
            "Perfect for golden hour lighting"
        ]
    },
    {
        id: 3,
        title: "Dancing Dip",
        category: "romantic",
        difficulty: "intermediate",
        location: "indoor",
        props: "none",
        duration: "3-4 minutes",
        description: "A classic dance-inspired pose where one partner dips the other, creating drama and romance reminiscent of old Hollywood films.",
        instructions: [
            "Partner 1 stands with feet shoulder-width apart",
            "Partner 2 leans back into Partner 1's supporting arm",
            "Partner 1's strong arm supports Partner 2's back",
            "Partner 2's outside leg can be lifted slightly",
            "Maintain eye contact throughout the dip"
        ],
        tips: [
            "Practice the dip slowly for safety",
            "Partner 1 should have strong core stability",
            "Keep the dip smooth and controlled",
            "Great for dramatic lighting effects"
        ]
    },
    {
        id: 4,
        title: "Sunset Silhouette",
        category: "romantic",
        difficulty: "easy",
        location: "outdoor",
        props: "none",
        duration: "5-10 minutes",
        description: "A romantic silhouette pose against a beautiful sunset or sunrise, creating a dreamy and ethereal atmosphere.",
        instructions: [
            "Position yourselves between the camera and the setting sun",
            "Stand close together in profile or facing each other",
            "Create interesting shapes with your bodies",
            "Hold hands or embrace gently",
            "Let the backlighting create natural silhouettes"
        ],
        tips: [
            "Time it during golden hour for best results",
            "Experiment with different poses quickly",
            "Use the sun's position to your advantage",
            "Try both profile and facing positions"
        ]
    },
    {
        id: 5,
        title: "Nose to Nose",
        category: "romantic",
        difficulty: "easy",
        location: "any",
        props: "none",
        duration: "1-2 minutes",
        description: "An adorable and intimate pose where partners touch noses, creating a playful yet romantic moment.",
        instructions: [
            "Stand or sit close together",
            "Gently touch the tips of your noses",
            "Maintain soft eye contact or close eyes",
            "Smile naturally or keep expressions tender",
            "Hands can rest on each other's face or shoulders"
        ],
        tips: [
            "Keep the nose touch light and gentle",
            "Try different angles for variety",
            "Perfect for close-up shots",
            "Great for capturing genuine smiles"
        ]
    },

    // PLAYFUL POSES
    {
        id: 6,
        title: "Piggyback Adventure",
        category: "playful",
        difficulty: "easy",
        location: "outdoor",
        props: "none",
        duration: "2-3 minutes",
        description: "A fun and energetic pose where one partner gives the other a piggyback ride, showing the playful side of your relationship.",
        instructions: [
            "Partner 1 bends slightly forward with hands ready to support",
            "Partner 2 jumps onto Partner 1's back",
            "Partner 2 wraps arms around Partner 1's shoulders",
            "Both partners smile and laugh naturally",
            "Partner 1 can pretend to run or walk"
        ],
        tips: [
            "Make sure the carrying partner is comfortable",
            "Capture candid laughter and joy",
            "Try different expressions and poses",
            "Great for outdoor adventure themes"
        ]
    },
    {
        id: 7,
        title: "Jumping Together",
        category: "playful",
        difficulty: "intermediate",
        location: "outdoor",
        props: "none",
        duration: "5-10 minutes",
        description: "An energetic pose where both partners jump simultaneously, capturing a moment of pure joy and freedom.",
        instructions: [
            "Stand side by side holding hands",
            "Count to three together",
            "Jump as high as you can simultaneously",
            "Keep holding hands while in the air",
            "Land safely and repeat for multiple shots"
        ],
        tips: [
            "Practice the timing together first",
            "Use burst mode for best results",
            "Try different jumping styles",
            "Ensure safe landing area"
        ]
    },
    {
        id: 8,
        title: "Tickle Fight",
        category: "playful",
        difficulty: "easy",
        location: "indoor",
        props: "none",
        duration: "3-5 minutes",
        description: "A candid and fun pose capturing the playful moments of a gentle tickle fight between partners.",
        instructions: [
            "Start in a comfortable sitting or lying position",
            "One partner begins gentle tickling",
            "Capture genuine laughter and reactions",
            "Switch roles for variety",
            "Keep movements natural and spontaneous"
        ],
        tips: [
            "Focus on capturing genuine emotions",
            "Keep tickling gentle and fun",
            "Try different positions and angles",
            "Perfect for intimate indoor settings"
        ]
    },
    {
        id: 9,
        title: "Food Fight Fun",
        category: "playful",
        difficulty: "intermediate",
        location: "indoor",
        props: "elaborate",
        duration: "10-15 minutes",
        description: "A messy but fun pose involving a playful food fight, perfect for couples who love to be silly together.",
        instructions: [
            "Set up in a kitchen or outdoor area",
            "Use safe foods like whipped cream or flour",
            "Start with gentle food throwing or smearing",
            "Capture the mess and laughter",
            "Have towels ready for cleanup"
        ],
        tips: [
            "Protect the camera and surroundings",
            "Use washable clothes",
            "Keep food items safe and non-staining",
            "Have cleanup supplies ready"
        ]
    },
    {
        id: 10,
        title: "Bubble Blowing",
        category: "playful",
        difficulty: "easy",
        location: "outdoor",
        props: "simple",
        duration: "5-10 minutes",
        description: "A whimsical pose with soap bubbles floating around the couple, creating a magical and playful atmosphere.",
        instructions: [
            "One or both partners blow bubbles",
            "Try to catch bubbles together",
            "Pose naturally while bubbles float around",
            "Experiment with different bubble sizes",
            "Capture the wonder and joy on your faces"
        ],
        tips: [
            "Use good quality bubble solution",
            "Time shots when bubbles are floating",
            "Try backlighting for magical effects",
            "Have fun and be spontaneous"
        ]
    },

    // FORMAL POSES
    {
        id: 11,
        title: "Classic Portrait",
        category: "formal",
        difficulty: "easy",
        location: "studio",
        props: "none",
        duration: "3-5 minutes",
        description: "A timeless formal portrait pose perfect for professional photos, anniversaries, or family portraits.",
        instructions: [
            "Stand or sit together with good posture",
            "Partner 1 slightly behind and to the side of Partner 2",
            "Maintain confident, pleasant expressions",
            "Keep hands positioned naturally",
            "Look directly at the camera or at each other"
        ],
        tips: [
            "Practice good posture beforehand",
            "Keep expressions natural and relaxed",
            "Pay attention to hand placement",
            "Coordinate clothing colors and styles"
        ]
    },
    {
        id: 12,
        title: "Walking Hand in Hand",
        category: "formal",
        difficulty: "easy",
        location: "outdoor",
        props: "none",
        duration: "5-10 minutes",
        description: "An elegant walking pose that captures the couple in motion, perfect for engagement or wedding photos.",
        instructions: [
            "Hold hands naturally while walking",
            "Maintain a comfortable walking pace",
            "Look ahead or at each other occasionally",
            "Keep posture upright and confident",
            "Photographer captures from various angles"
        ],
        tips: [
            "Practice walking together beforehand",
            "Choose a beautiful location or pathway",
            "Vary your pace for different shots",
            "Try different hand-holding styles"
        ]
    },
    {
        id: 13,
        title: "Seated Elegance",
        category: "formal",
        difficulty: "easy",
        location: "indoor",
        props: "simple",
        duration: "3-5 minutes",
        description: "A sophisticated seated pose using chairs or a bench, perfect for formal portraits and professional photos.",
        instructions: [
            "Sit together on a bench or chairs",
            "Maintain elegant posture",
            "Position hands gracefully",
            "Look at camera or each other with confidence",
            "Keep expressions warm but composed"
        ],
        tips: [
            "Choose furniture that complements your style",
            "Pay attention to leg positioning",
            "Keep backs straight but not stiff",
            "Coordinate your seating arrangement"
        ]
    },
    {
        id: 14,
        title: "Staircase Elegance",
        category: "formal",
        difficulty: "intermediate",
        location: "outdoor",
        props: "none",
        duration: "5-10 minutes",
        description: "A dramatic formal pose using stairs or steps to create levels and visual interest in the composition.",
        instructions: [
            "Position yourselves at different levels on the stairs",
            "One partner slightly higher than the other",
            "Maintain elegant posture and positioning",
            "Use the architecture to frame your poses",
            "Keep expressions sophisticated and confident"
        ],
        tips: [
            "Use the stairs' lines to your advantage",
            "Try different level combinations",
            "Be careful with footing and balance",
            "Consider the background architecture"
        ]
    },
    {
        id: 15,
        title: "Mirror Reflection",
        category: "formal",
        difficulty: "intermediate",
        location: "indoor",
        props: "simple",
        duration: "5-10 minutes",
        description: "An artistic formal pose using mirrors to create interesting reflections and depth in the photograph.",
        instructions: [
            "Position yourselves in front of a large mirror",
            "Create interesting angles with the reflection",
            "Look at each other, the camera, or the mirror",
            "Use the mirror to show different perspectives",
            "Maintain formal, elegant positioning"
        ],
        tips: [
            "Clean the mirror thoroughly beforehand",
            "Experiment with different angles",
            "Watch for unwanted reflections",
            "Use lighting to enhance the effect"
        ]
    },

    // CASUAL POSES
    {
        id: 16,
        title: "Coffee Shop Cuddle",
        category: "casual",
        difficulty: "easy",
        location: "indoor",
        props: "simple",
        duration: "3-5 minutes",
        description: "A cozy, intimate pose perfect for coffee shops or cafes, capturing everyday moments of togetherness.",
        instructions: [
            "Sit together at a small table or booth",
            "Share a drink or lean in close",
            "Maintain natural, relaxed expressions",
            "Use props like coffee cups or books",
            "Focus on genuine interaction and connection"
        ],
        tips: [
            "Choose a location with good natural light",
            "Keep poses natural and unforced",
            "Use the environment to tell a story",
            "Capture candid moments between poses"
        ]
    },
    {
        id: 17,
        title: "Picnic Blanket Bliss",
        category: "casual",
        difficulty: "easy",
        location: "outdoor",
        props: "simple",
        duration: "10-15 minutes",
        description: "A relaxed outdoor pose on a picnic blanket, perfect for capturing the casual, comfortable side of your relationship.",
        instructions: [
            "Spread a blanket in a scenic outdoor location",
            "Sit or lie together comfortably",
            "Include picnic props like baskets or food",
            "Interact naturally with each other and props",
            "Capture various positions and interactions"
        ],
        tips: [
            "Choose a location with beautiful scenery",
            "Bring props that reflect your personality",
            "Try different positions on the blanket",
            "Take advantage of natural lighting"
        ]
    },
    {
        id: 18,
        title: "Couch Snuggle",
        category: "casual",
        difficulty: "easy",
        location: "indoor",
        props: "none",
        duration: "5-10 minutes",
        description: "A comfortable, intimate pose on a couch or sofa, perfect for capturing cozy moments at home.",
        instructions: [
            "Sit together comfortably on a couch",
            "Snuggle naturally into each other",
            "Use pillows or blankets as props",
            "Maintain relaxed, content expressions",
            "Try different cuddling positions"
        ],
        tips: [
            "Ensure the couch and surroundings look neat",
            "Use soft lighting for a cozy atmosphere",
            "Try different angles and positions",
            "Focus on comfort and natural interaction"
        ]
    },
    {
        id: 19,
        title: "Cooking Together",
        category: "casual",
        difficulty: "intermediate",
        location: "indoor",
        props: "elaborate",
        duration: "15-20 minutes",
        description: "A fun, domestic pose showing the couple cooking or baking together, capturing everyday life and teamwork.",
        instructions: [
            "Set up in a kitchen with cooking props",
            "Engage in actual cooking or baking activities",
            "Capture natural interactions and teamwork",
            "Include close-ups of hands working together",
            "Show the joy and fun of cooking together"
        ],
        tips: [
            "Prepare ingredients and tools beforehand",
            "Keep the kitchen clean and organized",
            "Capture both wide shots and details",
            "Focus on genuine interaction and fun"
        ]
    },
    {
        id: 20,
        title: "Reading Together",
        category: "casual",
        difficulty: "easy",
        location: "indoor",
        props: "simple",
        duration: "5-10 minutes",
        description: "A peaceful, intellectual pose where the couple reads together, showing shared interests and quiet intimacy.",
        instructions: [
            "Sit comfortably together with books or magazines",
            "One partner can read to the other",
            "Share a book or read separate materials",
            "Maintain natural, focused expressions",
            "Show genuine interest in the reading material"
        ],
        tips: [
            "Choose books that reflect your interests",
            "Use good lighting for reading",
            "Capture both reading and interaction moments",
            "Try different seating arrangements"
        ]
    },

    // SEASONAL POSES
    {
        id: 21,
        title: "Autumn Leaf Toss",
        category: "seasonal",
        difficulty: "easy",
        location: "outdoor",
        props: "simple",
        duration: "10-15 minutes",
        description: "A playful autumn pose where couples toss colorful fall leaves in the air, celebrating the beauty of the season.",
        instructions: [
            "Gather a large pile of colorful autumn leaves",
            "Stand together and grab handfuls of leaves",
            "Toss leaves up in the air simultaneously",
            "Capture the leaves falling around you",
            "Laugh and enjoy the moment naturally"
        ],
        tips: [
            "Choose leaves in peak fall colors",
            "Use burst mode to capture falling leaves",
            "Try different throwing techniques",
            "Be prepared for multiple takes"
        ]
    },
    {
        id: 22,
        title: "Winter Wonderland",
        category: "seasonal",
        difficulty: "intermediate",
        location: "outdoor",
        props: "simple",
        duration: "10-15 minutes",
        description: "A magical winter pose in the snow, perfect for capturing the romance and beauty of the winter season.",
        instructions: [
            "Find a beautiful snowy location",
            "Dress warmly in coordinating winter clothes",
            "Build a snowman together or have a snowball fight",
            "Create snow angels side by side",
            "Capture the winter magic and your joy"
        ],
        tips: [
            "Dress in layers for warmth",
            "Protect camera equipment from snow",
            "Use the white snow for beautiful contrast",
            "Keep sessions shorter due to cold weather"
        ]
    },
    {
        id: 23,
        title: "Spring Flower Field",
        category: "seasonal",
        difficulty: "easy",
        location: "outdoor",
        props: "none",
        duration: "15-20 minutes",
        description: "A romantic spring pose in a field of blooming flowers, celebrating new beginnings and natural beauty.",
        instructions: [
            "Find a field or garden with blooming flowers",
            "Walk hand in hand through the flowers",
            "Sit or lie among the blooms",
            "Pick flowers for each other (where permitted)",
            "Capture the fresh, romantic spring atmosphere"
        ],
        tips: [
            "Research flower blooming seasons",
            "Respect private property and conservation areas",
            "Use flowers to frame your poses",
            "Take advantage of soft spring lighting"
        ]
    },
    {
        id: 24,
        title: "Summer Beach Romance",
        category: "seasonal",
        difficulty: "easy",
        location: "outdoor",
        props: "none",
        duration: "15-30 minutes",
        description: "A romantic summer pose on the beach, taking advantage of sand, waves, and beautiful ocean scenery.",
        instructions: [
            "Walk hand in hand along the shoreline",
            "Sit together watching the sunset",
            "Play in the waves together",
            "Write messages in the sand",
            "Capture the carefree summer spirit"
        ],
        tips: [
            "Time shoots for golden hour",
            "Protect equipment from sand and water",
            "Use the ocean as a beautiful backdrop",
            "Capture both posed and candid moments"
        ]
    },
    {
        id: 25,
        title: "Holiday Magic",
        category: "seasonal",
        difficulty: "intermediate",
        location: "indoor",
        props: "elaborate",
        duration: "20-30 minutes",
        description: "A festive holiday pose with decorations and seasonal elements, perfect for holiday cards and family photos.",
        instructions: [
            "Set up with holiday decorations and lights",
            "Wear coordinating holiday outfits",
            "Exchange gifts or decorate together",
            "Sit by a fireplace or Christmas tree",
            "Capture the warmth and joy of the season"
        ],
        tips: [
            "Plan decorations and outfits in advance",
            "Use holiday lights for warm lighting",
            "Include meaningful holiday traditions",
            "Capture both formal and candid moments"
        ]
    },

    // ADVENTURE POSES
    {
        id: 26,
        title: "Mountain Peak Victory",
        category: "adventure",
        difficulty: "advanced",
        location: "outdoor",
        props: "none",
        duration: "5-10 minutes",
        description: "An adventurous pose at a mountain peak or scenic overlook, celebrating achievement and shared adventures.",
        instructions: [
            "Reach a mountain peak or scenic viewpoint together",
            "Celebrate your achievement with raised arms",
            "Embrace while taking in the view",
            "Point out landmarks to each other",
            "Capture the sense of accomplishment and adventure"
        ],
        tips: [
            "Plan the hike and bring proper equipment",
            "Check weather conditions beforehand",
            "Bring extra batteries for cold weather",
            "Focus on the achievement and joy"
        ]
    },
    {
        id: 27,
        title: "Camping Under Stars",
        category: "adventure",
        difficulty: "advanced",
        location: "outdoor",
        props: "elaborate",
        duration: "30-60 minutes",
        description: "A romantic adventure pose while camping, using campfire light and starry skies for a magical atmosphere.",
        instructions: [
            "Set up camp in a beautiful outdoor location",
            "Build a campfire for warm lighting",
            "Sit together by the fire or in front of your tent",
            "Use the stars and fire for natural lighting",
            "Capture the romance of outdoor adventure"
        ],
        tips: [
            "Bring proper camping equipment",
            "Use long exposure for star photography",
            "Keep safety in mind with fire and darkness",
            "Plan for changing light conditions"
        ]
    },
    {
        id: 28,
        title: "Kayaking Adventure",
        category: "adventure",
        difficulty: "advanced",
        location: "outdoor",
        props: "elaborate",
        duration: "30-45 minutes",
        description: "An active adventure pose while kayaking or canoeing, showing your shared love for water sports and outdoor activities.",
        instructions: [
            "Rent or bring kayaks to a beautiful water location",
            "Paddle together in tandem or side by side",
            "Take breaks to pose and enjoy the scenery",
            "Capture action shots while paddling",
            "Show teamwork and adventure spirit"
        ],
        tips: [
            "Ensure water safety and proper equipment",
            "Protect camera equipment from water",
            "Choose calm water for easier photography",
            "Capture both action and rest moments"
        ]
    },
    {
        id: 29,
        title: "Rock Climbing Team",
        category: "adventure",
        difficulty: "advanced",
        location: "outdoor",
        props: "elaborate",
        duration: "45-90 minutes",
        description: "An extreme adventure pose while rock climbing, showcasing trust, teamwork, and shared challenges.",
        instructions: [
            "Find a safe climbing location with proper equipment",
            "Take turns belaying and climbing",
            "Capture moments of encouragement and support",
            "Show the trust and teamwork involved",
            "Celebrate successful climbs together"
        ],
        tips: [
            "Prioritize safety with proper equipment and training",
            "Work with experienced climbers if you're beginners",
            "Protect camera equipment during climbing",
            "Focus on teamwork and trust"
        ]
    },
    {
        id: 30,
        title: "Bike Ride Romance",
        category: "adventure",
        difficulty: "intermediate",
        location: "outdoor",
        props: "simple",
        duration: "20-30 minutes",
        description: "A fun adventure pose while biking together, perfect for active couples who love exploring on two wheels.",
        instructions: [
            "Rent or bring bikes to a scenic location",
            "Ride side by side or in tandem",
            "Stop at scenic viewpoints for photos",
            "Capture both riding action and rest moments",
            "Show the joy of exploring together"
        ],
        tips: [
            "Choose safe, scenic bike paths",
            "Wear helmets and appropriate gear",
            "Plan stops for photography opportunities",
            "Capture both wide shots and close-ups"
        ]
    }
];

// Additional data arrays for filtering and organization
const CATEGORIES = [
    { value: 'all', label: 'All Categories', icon: 'fas fa-th' },
    { value: 'romantic', label: 'Romantic', icon: 'fas fa-heart' },
    { value: 'playful', label: 'Playful', icon: 'fas fa-smile' },
    { value: 'formal', label: 'Formal', icon: 'fas fa-user-tie' },
    { value: 'casual', label: 'Casual', icon: 'fas fa-home' },
    { value: 'seasonal', label: 'Seasonal', icon: 'fas fa-leaf' },
    { value: 'adventure', label: 'Adventure', icon: 'fas fa-mountain' }
];

const DIFFICULTIES = [
    { value: 'all', label: 'All Levels', icon: 'fas fa-signal' },
    { value: 'easy', label: 'Easy', icon: 'fas fa-signal', bars: 1 },
    { value: 'intermediate', label: 'Intermediate', icon: 'fas fa-signal', bars: 2 },
    { value: 'advanced', label: 'Advanced', icon: 'fas fa-signal', bars: 3 }
];

const LOCATIONS = [
    { value: 'all', label: 'Any Location', icon: 'fas fa-globe' },
    { value: 'indoor', label: 'Indoor', icon: 'fas fa-home' },
    { value: 'outdoor', label: 'Outdoor', icon: 'fas fa-tree' },
    { value: 'studio', label: 'Studio', icon: 'fas fa-camera' },
    { value: 'nature', label: 'Nature', icon: 'fas fa-leaf' }
];

const PROPS = [
    { value: 'all', label: 'Any Props', icon: 'fas fa-magic' },
    { value: 'none', label: 'No Props', icon: 'fas fa-times' },
    { value: 'simple', label: 'Simple Props', icon: 'fas fa-star' },
    { value: 'elaborate', label: 'Elaborate Props', icon: 'fas fa-stars' }
];

// Utility functions for pose management
const PoseUtils = {
    // Get all poses or filter by criteria
    getPoses: (filters = {}) => {
        let filteredPoses = [...POSES_DATA];
        
        if (filters.category && filters.category !== 'all') {
            filteredPoses = filteredPoses.filter(pose => pose.category === filters.category);
        }
        
        if (filters.difficulty && filters.difficulty !== 'all') {
            filteredPoses = filteredPoses.filter(pose => pose.difficulty === filters.difficulty);
        }
        
        if (filters.location && filters.location !== 'all') {
            filteredPoses = filteredPoses.filter(pose => pose.location === filters.location || pose.location === 'any');
        }
        
        if (filters.props && filters.props !== 'all') {
            filteredPoses = filteredPoses.filter(pose => pose.props === filters.props);
        }
        
        return filteredPoses;
    },
    
    // Get a random pose from filtered results
    getRandomPose: (filters = {}) => {
        const poses = PoseUtils.getPoses(filters);
        if (poses.length === 0) return null;
        
        const randomIndex = Math.floor(Math.random() * poses.length);
        return poses[randomIndex];
    },
    
    // Get pose by ID
    getPoseById: (id) => {
        return POSES_DATA.find(pose => pose.id === id);
    },
    
    // Get poses by category
    getPosesByCategory: (category) => {
        return POSES_DATA.filter(pose => pose.category === category);
    },
    
    // Get poses by difficulty
    getPosesByDifficulty: (difficulty) => {
        return POSES_DATA.filter(pose => pose.difficulty === difficulty);
    },
    
    // Search poses by title or description
    searchPoses: (query) => {
        const searchTerm = query.toLowerCase();
        return POSES_DATA.filter(pose => 
            pose.title.toLowerCase().includes(searchTerm) ||
            pose.description.toLowerCase().includes(searchTerm) ||
            pose.category.toLowerCase().includes(searchTerm)
        );
    },
    
    // Get category info
    getCategoryInfo: (categoryValue) => {
        return CATEGORIES.find(cat => cat.value === categoryValue);
    },
    
    // Get difficulty info
    getDifficultyInfo: (difficultyValue) => {
        return DIFFICULTIES.find(diff => diff.value === difficultyValue);
    },
    
    // Get location info
    getLocationInfo: (locationValue) => {
        return LOCATIONS.find(loc => loc.value === locationValue);
    },
    
    // Get props info
    getPropsInfo: (propsValue) => {
        return PROPS.find(prop => prop.value === propsValue);
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        POSES_DATA,
        CATEGORIES,
        DIFFICULTIES,
        LOCATIONS,
        PROPS,
        PoseUtils
    };
}