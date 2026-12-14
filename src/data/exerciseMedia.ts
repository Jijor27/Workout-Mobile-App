export interface ExerciseMediaMeta {
  exerciseId: string;
  sourceName: string;
  imageUrl: string;
  videoUrl: string;
  targetMuscles: string[];
  instructions: string[];
  overview: string;
}

export const EXERCISE_MEDIA_MAP: Record<string, ExerciseMediaMeta> = {
  "home-pike-handstand-pushup": {
    "exerciseId": "exr_41n2hmvGdVRvvnNY",
    "sourceName": "Pike Push up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/NPtWT9FuRZ.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/db52igZ/41n2hmvGdVRvvnNY__Pike-Push-up-(on-Bench)-(VERSION-2)_Chest.mp4",
    "targetMuscles": [
      "PECTORALIS MAJOR CLAVICULAR HEAD",
      "PECTORALIS MAJOR STERNAL HEAD"
    ],
    "instructions": [
      "Lift your hips and push your body back into a downward dog yoga position, where your body forms an inverted V shape, with your head between your shoulders.",
      "Lower your upper body towards the ground by bending your elbows, keeping your head down and your hips high, until your head nearly touches the floor.",
      "Push your body back up to the starting position, extending your elbows and using your shoulders and upper body strength.",
      "Repeat the exercise for your desired number of repetitions, ensuring to maintain the correct form throughout."
    ],
    "overview": "The Pike Push Up is an upper body exercise that primarily targets the shoulders, chest, and upper back, offering a higher intensity workout than regular push ups. It's suitable for individuals at an intermediate fitness level who are looking to enhance their strength, flexibility, and muscle definition. Someone would want to do it because it not only improves physical strength but also enhances core stability and balance, without requiring any gym equipment."
  },
  "home-archer-deficit-pushup": {
    "exerciseId": "exr_41n2hWgAAtQeA3Lh",
    "sourceName": "Wide Hand Push up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/PvR5nLWE36.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/9fAkdU0/41n2hWgAAtQeA3Lh__Wide-Hand-Push-up_Chest.mp4",
    "targetMuscles": [
      "PECTORALIS MAJOR STERNAL HEAD"
    ],
    "instructions": [
      "Keep your body straight and rigid, from your head to your heels, engaging your core.",
      "Lower your body towards the ground, bending your elbows out to the sides until your chest nearly touches the floor.",
      "Pause for a moment at the bottom of the movement, ensuring your elbows are at a 90-degree angle.",
      "Push your body back up to the starting position, extending your arms fully but without locking your elbows. Repeat the process for the desired number of repetitions."
    ],
    "overview": "The Wide Hand Push Up is a beneficial exercise that targets and strengthens the chest, shoulders, and upper body muscles. This exercise is suitable for individuals at all fitness levels, especially those looking to enhance their upper body strength and endurance. Incorporating Wide Hand Push Ups into your routine can improve muscle definition, boost overall body strength, and enhance functional fitness, making everyday tasks easier."
  },
  "home-pseudo-planche-pushup": {
    "exerciseId": "exr_41n2hGUso7JFmuYR",
    "sourceName": "Decline Push-Up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/Fw2auG2NBK.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/diH7Mj2/41n2hGUso7JFmuYR__Decline-Push-Up_Chest_.mp4",
    "targetMuscles": [
      "PECTORALIS MAJOR CLAVICULAR HEAD",
      "PECTORALIS MAJOR STERNAL HEAD"
    ],
    "instructions": [
      "Walk your feet up onto the bench or step, keeping your body straight from your head to your heels, this will be your starting position.",
      "Lower your body towards the ground while keeping your elbows close to your body until your chest nearly touches the floor.",
      "Push your body up back to the starting position by fully extending your arms, while maintaining your body straight.",
      "Repeat the process for the desired number of repetitions, ensuring to keep your core tight and back flat throughout the exercise."
    ],
    "overview": "The Decline Push-Up is a challenging upper body exercise that targets the chest, shoulders, triceps, and core muscles. It's particularly beneficial for individuals seeking to intensify their workout and enhance upper body strength. By performing this exercise, individuals can improve muscle definition, particularly in the lower chest, and increase overall body stability."
  },
  "home-pullup-doorway-row": {
    "exerciseId": "exr_41n2hU4y6EaYXFhr",
    "sourceName": "Pull up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/gNdMNPVxAj.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/LoQH8Ur/41n2hU4y6EaYXFhr__Pull-up-(wide-grip)_Back_.mp4",
    "targetMuscles": [
      "LATISSIMUS DORSI"
    ],
    "instructions": [
      "With a firm grip on the bar, pull your shoulder blades down and back, bend your legs at the knees if necessary, and cross your ankles.",
      "Engage your core and pull your body up until your chin is above the bar while keeping your elbows close to your body.",
      "Hold this position for a moment, ensuring your chest is close or touching the bar.",
      "Slowly lower your body back down to the starting position, fully extending your arms and maintaining control throughout the movement."
    ],
    "overview": "The pull-up is a comprehensive upper body exercise that primarily targets the muscles in your back, arms, and shoulders, promoting strength, endurance, and muscle growth. This exercise is suitable for individuals at all fitness levels, with modifications available for beginners and challenges for advanced athletes. People would want to do pull-ups as they are highly effective in improving upper body strength, enhancing body composition, and contributing to better overall physical health."
  },
  "home-inverted-towel-row": {
    "exerciseId": "exr_41n2hdkBpqwoDmVq",
    "sourceName": "Suspended Row",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/bXwXW2WUCj.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/im3VsRd/41n2hdkBpqwoDmVq__Suspended-Row_Back_.mp4",
    "targetMuscles": [
      "INFRASPINATUS",
      "TRAPEZIUS UPPER FIBERS",
      "TRAPEZIUS LOWER FIBERS",
      "TERES MAJOR",
      "TERES MINOR",
      "LATISSIMUS DORSI",
      "TRAPEZIUS MIDDLE FIBERS"
    ],
    "instructions": [
      "Stand facing the straps, grab the handles and lean back until your body is at a slight angle, keeping your feet shoulder-width apart.",
      "Keeping your body straight and your core engaged, pull your chest up to the handles by bending your elbows and squeezing your shoulder blades together.",
      "Pause at the top of the movement, then slowly lower your body back to the starting position, extending your arms fully.",
      "Repeat this movement for the desired number of repetitions, maintaining control and proper form throughout each rep."
    ],
    "overview": "The Suspended Row is a dynamic full-body exercise that primarily targets the muscles in your back, arms, and core, promoting muscle growth and endurance. It's a versatile workout suitable for both beginners and advanced fitness enthusiasts, as it can be easily modified to match individual strength levels. People would want to incorporate this exercise into their routine to improve upper body strength, promote better posture, and increase functional fitness."
  },
  "home-towel-band-curl": {
    "exerciseId": "exr_41n2hqjVS3nwBoyr",
    "sourceName": "Two Legs Hammer Curl with Towel",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/FSiUO8Qvgu.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/z4Dufyo/41n2hqjVS3nwBoyr__Two-Legs-Hammer-Curl-with-Towel-(VERSION-2).mp4",
    "targetMuscles": [
      "BRACHIORADIALIS"
    ],
    "instructions": [
      "Place a dumbbell or any weighted object in the center of the towel and hold it securely.",
      "Keeping your elbows close to your body, slowly lift the weighted towel towards your chest by bending your elbows.",
      "Once your hands reach chest level, pause for a moment, then slowly lower the towel back down to the starting position.",
      "Repeat this motion for your desired number of repetitions, ensuring to maintain control and proper form throughout the exercise."
    ],
    "overview": "The Two Legs Hammer Curl with Towel is a versatile strength-training exercise that targets the biceps, forearms, and grip strength, providing a comprehensive upper body workout. It's ideal for athletes, fitness enthusiasts, or anyone looking to improve their upper body strength and endurance. By incorporating this exercise into your routine, you can enhance muscle tone, improve grip strength for daily tasks, and add variety to your workout, reducing monotony."
  },
  "home-overhead-band-tricep": {
    "exerciseId": "exr_41n2hLA8xydD4dzE",
    "sourceName": "Triceps Press",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/Ocsii6p15A.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/Efw1JG7/41n2hLA8xydD4dzE__Triceps-Press-(Head-Below-Bench)_Upper-Arms.mp4",
    "targetMuscles": [
      "TRICEPS BRACHII"
    ],
    "instructions": [
      "Bend your elbows to lower the dumbbell behind your head, keeping your upper arms stationary and close to your head.",
      "Make sure your elbows are at about a 90-degree angle at the bottom of the movement.",
      "Push the dumbbell back up to the starting position using your triceps to lift the weight.",
      "Repeat this exercise for the desired amount of repetitions, ensuring you maintain your form throughout."
    ],
    "overview": "The Triceps Press is a strength training exercise specifically targeting the triceps muscles, which are crucial for arm strength and definition. This exercise is perfect for individuals of all fitness levels, from beginners looking to tone their arms to advanced athletes seeking to build muscle mass. By incorporating the Triceps Press into your workout routine, you can improve upper body strength, enhance muscular endurance, and achieve a well-defined arm physique."
  },
  "home-band-lateral-raise": {
    "exerciseId": "exr_41n2hS5UrMusVCEE",
    "sourceName": "Lateral Raise with Towel",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/22Tt0d6ekf.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/34FGFWa/41n2hS5UrMusVCEE__Lateral-Raise-with-Towel_Shoulders_.mp4",
    "targetMuscles": [
      "LATERAL DELTOID"
    ],
    "instructions": [
      "Keep your arms straight and slowly lift the towel out to your sides until your arms are parallel to the floor, maintaining tension on the towel throughout the movement.",
      "Pause for a moment at the top of the movement, making sure to keep your shoulders down and not hunch them up towards your ears.",
      "Slowly lower the towel back down to the starting position, keeping your arms straight and maintaining the tension on the towel.",
      "Repeat this movement for your desired number of repetitions, ensuring to keep your core engaged and your movements controlled throughout the exercise."
    ],
    "overview": "The Lateral Raise with Towel is an effective exercise that targets and strengthens the shoulder muscles, particularly the deltoids, and enhances stability and flexibility. It's an ideal workout for individuals of all fitness levels who seek to improve their upper body strength and posture. People would want to do this exercise as it not only boosts muscle tone, but also promotes better body alignment and can aid in injury prevention."
  },
  "home-bulgarian-split-squat": {
    "exerciseId": "exr_41n2hpLLs1uU5atr",
    "sourceName": "Bulgarian Split Squat",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/HLm5e1fMdO.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/bn2Y6tf/41n2hpLLs1uU5atr__Bulgarian-Split-Squat_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "QUADRICEPS"
    ],
    "instructions": [
      "Keep your chest up and your core engaged as you lower your body down into a lunge position, bending both knees to about a 90-degree angle, while ensuring your right knee doesn't go past your right foot.",
      "Push through your right heel to lift your body back up to the starting position, keeping your left foot on the bench or box.",
      "Repeat this movement for the desired number of repetitions, then switch legs and perform the same steps.",
      "Remember to maintain good posture throughout the exercise, keeping your back straight and your gaze forward."
    ],
    "overview": "The Bulgarian Split Squat is a lower body strength exercise that targets the quads, glutes, and hamstrings, while also improving balance and mobility. It's suitable for everyone from beginners to advanced athletes, as it can be modified to suit different fitness levels. People would want to perform this exercise because it helps to correct muscle imbalances, enhances athletic performance, and contributes to overall lower body strength."
  },
  "home-pistol-shrimp-squat": {
    "exerciseId": "exr_41n2hd78zujKUEWK",
    "sourceName": "Single Leg Squat",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/MosYINt7dV.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/BtdDtSc/41n2hd78zujKUEWK__Single-Leg-Squat-(pistol)-male_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "QUADRICEPS"
    ],
    "instructions": [
      "Extend your arms in front of you to help maintain balance, and shift your weight onto the standing leg.",
      "Slowly lower your body by bending your standing leg at the knee, keeping your back straight and your knee over your foot.",
      "Go as low as you can while maintaining balance, ideally until your thigh is parallel with the ground, and keep the other leg extended in front of you.",
      "Push back up to the starting position, keeping your weight on the standing leg, then repeat the exercise with the other leg."
    ],
    "overview": "The Single Leg Squat is a challenging exercise that targets the lower body, specifically the quadriceps, hamstrings, glutes, and core, while also improving balance and stability. It's an excellent choice for athletes and fitness enthusiasts of all levels, especially those seeking to enhance unilateral strength and coordination. By incorporating this exercise into your routine, you can address muscle imbalances, reduce risk of injury, and improve overall athletic performance."
  },
  "home-nordic-hamstring-slider": {
    "exerciseId": "exr_41n2hnFD2bT6sruf",
    "sourceName": "Sliding Floor Bridge Curl on Towel",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/f1c1Qr2316.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/UintDRh/41n2hnFD2bT6sruf__Sliding-Floor-Bridge-Curl-on-Towel_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "HAMSTRINGS",
      "RECTUS ABDOMINIS"
    ],
    "instructions": [
      "Push your hips upward into a bridge position, keeping your upper back and shoulders on the ground, and your hands by your sides.",
      "Slowly slide your feet away from your body using the towel, extending your legs fully while keeping your hips elevated.",
      "After fully extending your legs, slowly pull your feet back towards your body, using your hamstrings and glutes to pull while maintaining the bridge position.",
      "Lower your hips back to the floor to complete one repetition, then repeat this process for the desired number of repetitions."
    ],
    "overview": "The Sliding Floor Bridge Curl on Towel is a dynamic exercise that primarily targets the hamstrings, glutes, and core, providing an effective way to strengthen and tone these areas. This exercise is suitable for individuals of all fitness levels who wish to improve their lower body strength, stability, and flexibility. People would want to perform this exercise because it not only enhances muscle tone and definition, but also improves overall balance and posture, contributing to better physical performance in day-to-day activities and sports."
  },
  "home-single-leg-rdl": {
    "exerciseId": "exr_41n2hrHSqBnVWRRB",
    "sourceName": "Bodyweight Single Leg Deadlift",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/VeFtV3UOHd.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/xdO6Mmu/41n2hrHSqBnVWRRB__Bodyweight-Single-Leg-Deadlift_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS"
    ],
    "instructions": [
      "Slowly bend forward at the hips, keeping your back straight and extending your free leg behind you for balance.",
      "Continue to bend forward until your torso is parallel to the floor, or as far as your flexibility allows, making sure to keep your standing leg slightly bent.",
      "Pause for a moment at the bottom of the movement, then slowly return to the starting position, maintaining balance and control throughout the movement.",
      "Repeat the exercise for your desired number of repetitions, then switch legs and perform the same number of repetitions with the other leg."
    ],
    "overview": "The Bodyweight Single Leg Deadlift is a versatile exercise that primarily targets the hamstrings, glutes, lower back, and core, enhancing overall body strength and stability. It's an excellent choice for individuals at any fitness level, particularly those seeking to improve balance, coordination, and unilateral strength. By incorporating this exercise into their routine, individuals can reap the benefits of better posture, injury prevention, and enhanced athletic performance."
  },
  "home-plyo-jump-squat": {
    "exerciseId": "exr_41n2hbdZww1thMKz",
    "sourceName": "Jump Squat",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/YfCTLiECo2.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/1QmQoYs/41n2hbdZww1thMKz__Jump-Squat-II_Thighs_.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "QUADRICEPS"
    ],
    "instructions": [
      "Begin the exercise by performing a regular squat, bending your knees and pushing your hips back as if you're about to sit on a chair.",
      "Once you reach the lowest point of your squat, use your feet to explode upwards, jumping as high as you can.",
      "As you land, control your body to smoothly transition back into the squat position, absorbing the impact with your legs.",
      "Repeat this process for your desired number of repetitions, ensuring to maintain proper form throughout the exercise."
    ],
    "overview": "The Jump Squat is a powerful exercise that strengthens and tones the lower body, specifically targeting the glutes, quads, and calves while also improving cardiovascular health and enhancing balance. It's an ideal workout for both beginners and advanced fitness enthusiasts due to its adjustable intensity. Individuals would want to incorporate Jump Squats into their routine for its ability to boost athletic performance, increase fat burning, and promote overall body strength."
  },
  "home-plyo-pushup": {
    "exerciseId": "exr_41n2hkmMrSwcHkZ8",
    "sourceName": "Clap Push Up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/lFYWJB9Dmn.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/EGwyJye/41n2hkmMrSwcHkZ8__Clap-Push-Up_Plyometrics_Chest.mp4",
    "targetMuscles": [
      "PECTORALIS MAJOR CLAVICULAR HEAD",
      "TRICEPS BRACHII",
      "PECTORALIS MAJOR STERNAL HEAD",
      "ANTERIOR DELTOID"
    ],
    "instructions": [
      "Lower your body towards the ground, keeping your elbows close to your body and your core engaged.",
      "Push your body upwards with enough force to lift your hands off the ground.",
      "While in mid-air, quickly clap your hands together and then place them back in the original position before you land.",
      "Land softly, absorbing the impact with your arms, and immediately begin your next repetition."
    ],
    "overview": "The Clap Push Up is a dynamic exercise that combines strength training and plyometrics, enhancing both upper body strength and explosive power. It's an ideal workout for athletes or fitness enthusiasts who are looking to improve their physical performance, particularly in sports that require quick and powerful movements. Individuals may choose to incorporate Clap Push Ups into their routine to challenge their muscles in a new way, boost their cardiovascular health, and increase their overall fitness level."
  },
  "home-hanging-leg-raise": {
    "exerciseId": "exr_41n2hMZCmZBvQApL",
    "sourceName": "Hanging Straight Leg Raise",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/RAFQMtW2iL.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/tICSJgV/41n2hMZCmZBvQApL__Hanging-Straight-Leg-Raise-(female)_Hips.mp4",
    "targetMuscles": [
      "RECTUS ABDOMINIS",
      "SERRATUS ANTE"
    ],
    "instructions": [
      "Keeping your legs straight and together, raise them up in front of you until they are parallel to the ground, or as high as you can comfortably go.",
      "Hold this position for a few seconds, making sure to engage your abdominal muscles.",
      "Slowly lower your legs back down to the starting position, maintaining control to avoid swinging.",
      "Repeat this process for your desired number of repetitions, ensuring to keep your core engaged throughout the exercise."
    ],
    "overview": "The Hanging Straight Leg Raise is a dynamic core exercise that primarily targets the abdominal and hip flexor muscles, enhancing core strength and stability. It is suitable for people of all fitness levels, from beginners to advanced athletes, as it can be modified to match individual fitness abilities. Individuals would want to incorporate this exercise into their routine to improve their overall balance, posture, athletic performance, and to help prevent lower back pain."
  },
  "gym-incline-db-press": {
    "exerciseId": "exr_41n2hsVHu7B1MTdr",
    "sourceName": "Palms In Incline Bench Press",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/DhC4s2apCJ.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/s8X7w7I/41n2hsVHu7B1MTdr__Dumbbell-Palms-In-Incline-Bench-Press.mp4",
    "targetMuscles": [
      "TRICEPS BRACHII"
    ],
    "instructions": [
      "Sit down on the bench with your feet flat on the floor and grip the barbell with your palms facing towards you, ensuring that your hands are shoulder-width apart.",
      "Lift the barbell off the rack and hold it directly above your chest with your arms fully extended, this is your starting position.",
      "Slowly lower the barbell towards your chest while keeping your elbows close to your body, pause for a moment when the barbell is just an inch away from your chest.",
      "Push the barbell back to the starting position while exhaling, fully extending your arms but not locking your elbows. Repeat the exercise for the desired number of repetitions."
    ],
    "overview": "The Palms In Incline Bench Press is a strength training exercise that primarily targets the upper chest and triceps, while also engaging the shoulders. It is suitable for individuals at all fitness levels who are looking to improve upper body strength, muscle mass, and overall physique. People may choose this exercise for its effectiveness in enhancing muscle definition and promoting better posture, as well as its ability to provide a more challenging variation to the traditional bench press."
  },
  "gym-overhead-press": {
    "exerciseId": "exr_41n2hs6camM22yBG",
    "sourceName": "Seated Shoulder Press",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/bQUAOjC7qA.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/fe5R356/41n2hs6camM22yBG__Dumbbell-Seated-Shoulder-Press_Shoulders_.mp4",
    "targetMuscles": [
      "ANTERIOR DELTOID"
    ],
    "instructions": [
      "Keeping your back pressed firmly against the bench and your feet flat on the floor, push the dumbbells upward until your arms are fully extended, but do not lock your elbows.",
      "Hold this position for a moment, making sure to keep your core engaged and your shoulders down to avoid straining your neck.",
      "Slowly lower the dumbbells back to the starting position at shoulder level, ensuring that you control the movement rather than letting the weights drop.",
      "Repeat this movement for your desired number of repetitions, maintaining proper form throughout."
    ],
    "overview": "The Seated Shoulder Press is a highly effective upper body exercise that targets the deltoids, triceps, and upper pectoral muscles, promoting improved strength and muscle tone. It is suitable for individuals at all fitness levels, from beginners to advanced athletes, as the weight can be easily adjusted to match the user's capabilities. People would want to do this exercise to enhance their shoulder strength, improve upper body stability, and contribute to a well-rounded fitness routine."
  },
  "gym-cable-fly": {
    "exerciseId": "exr_41n2hxnFMotsXTj3",
    "sourceName": "Bench Press",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/A8OLBqBa26.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/N75Uemp/41n2hxnFMotsXTj3__Barbell-Bench-Press_Chest2_.mp4",
    "targetMuscles": [
      "PECTORALIS MAJOR STERNAL HEAD"
    ],
    "instructions": [
      "Grip the barbell with your hands slightly wider than shoulder-width apart, palms facing your feet, and lift it off the rack, holding it straight over your chest with your arms fully extended.",
      "Slowly lower the barbell down to your chest while keeping your elbows at a 90-degree angle.",
      "Once the barbell touches your chest, push it back up to the starting position while keeping your back flat on the bench.",
      "Repeat this process for the desired number of repetitions, always maintaining control of the barbell and ensuring your form is correct."
    ],
    "overview": "The Bench Press is a classic strength training exercise that primarily targets the chest, shoulders, and triceps, contributing to upper body muscle development. It is suitable for anyone, from beginners to professional athletes, looking to improve their upper body strength and muscular endurance. Individuals may want to incorporate bench press into their routine for its effectiveness in enhancing physical performance, promoting bone health, and improving body composition."
  },
  "gym-lat-pulldown": {
    "exerciseId": "exr_41n2hXszY7TgwKy4",
    "sourceName": "Chin-Up",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/S7KbaJxkei.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/fo9sp6c/41n2hXszY7TgwKy4__Chin-Up_Back_.mp4",
    "targetMuscles": [
      "LATISSIMUS DORSI"
    ],
    "instructions": [
      "Pull your body upwards towards the bar, keeping your elbows close to your body and your core engaged.",
      "Continue to pull yourself up until your chin is above the bar, making sure to keep your body straight and not to swing.",
      "Hold the position for a second, then slowly lower yourself back down until your arms are fully extended.",
      "Repeat the process for the desired number of repetitions, ensuring to maintain proper form throughout."
    ],
    "overview": "The Chin-Up is a highly effective upper body exercise that primarily targets the muscles in your back, shoulders, and arms, contributing to improved strength, posture, and overall muscle definition. It is ideal for fitness enthusiasts of all levels, from beginners to advanced, as it can be modified to match individual strength levels. People might want to incorporate Chin-ups into their fitness routine for its comprehensive muscle engagement, potential for progression, and the convenience of needing minimal equipment."
  },
  "gym-chest-supported-row": {
    "exerciseId": "exr_41n2hY9EdwkdGz9a",
    "sourceName": "Dumbbell One Arm Bent-over Row",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/yJd6FeW6VA.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/7imWBgZ/41n2hY9EdwkdGz9a__Dumbbell-Bent-over-Row_Back_.mp4",
    "targetMuscles": [
      "TERES MINOR",
      "INFRASPINATUS",
      "TRAPEZIUS MIDDLE FIBERS",
      "TRAPEZIUS LOWER FIBERS",
      "TERES MAJOR",
      "LATISSIMUS DORSI"
    ],
    "instructions": [
      "Bend your knees slightly and lean forward from your waist until your torso is almost parallel to the floor, making sure to keep your back straight.",
      "Hold onto the bench with your free hand for support, and let the hand holding the dumbbell hang down from your shoulder.",
      "Pull the dumbbell up towards your waist, keeping your elbow close to your body and squeezing your shoulder blades together at the top of the movement.",
      "Lower the dumbbell back down in a controlled manner to the starting position, and repeat the exercise for your desired number of reps before switching to the other arm."
    ],
    "overview": "The Dumbbell One Arm Bent-over Row is a strength-building exercise that primarily targets the muscles in your back, shoulders, and arms. It is ideal for individuals at intermediate or advanced fitness levels, aiming to enhance their upper body strength and endurance. People would want to incorporate this exercise into their routine to improve muscle balance, promote better posture, and boost overall athletic performance."
  },
  "gym-incline-curl": {
    "exerciseId": "exr_41n2hGioS8HumEF7",
    "sourceName": "Hammer Curl",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/kCGgHyMFzA.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/nuYT8c2/41n2hGioS8HumEF7__Cable-Hammer-Curl-(with-rope)-(male)_Forearms_.mp4",
    "targetMuscles": [
      "BRACHIORADIALIS"
    ],
    "instructions": [
      "Keep your upper arms stationary, exhale and curl the weights while contracting your biceps. Continue to raise the weights until your biceps are fully contracted and the dumbbells are at shoulder level. Hold the contracted position for a brief pause as you squeeze your biceps.",
      "Inhale and slowly begin to lower the dumbbells back to the starting position.",
      "Make sure to keep your elbows close to your torso at all times.",
      "Repeat this movement for the recommended amount of repetitions."
    ],
    "overview": "The Hammer Curl is a strength-building exercise primarily targeting the biceps and brachialis muscles, as well as engaging the forearms. It's suitable for anyone looking to enhance their upper arm strength and muscular definition, from beginners to advanced fitness enthusiasts. Individuals may want to incorporate Hammer Curls into their routine for improved grip strength, enhanced arm aesthetics, and better performance in sports or activities that require strong and stable arms."
  },
  "gym-rope-pushdown": {
    "exerciseId": "exr_41n2hdHtZrMPkcqY",
    "sourceName": "Dumbbell Lying Floor Skull Crusher",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/LqKaE2JobC.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/9UKW2aC/41n2hdHtZrMPkcqY__Dumbbell-Lying-Floor-Skullcrusher_Upper-Arms.mp4",
    "targetMuscles": [
      "TRICEPS BRACHII"
    ],
    "instructions": [
      "Extend your arms straight up towards the ceiling, ensuring that your elbows are directly above your shoulders and your wrists are in line with your elbows.",
      "Slowly bend your elbows, lowering the dumbbells down towards your temples, while keeping your elbows stationary and your upper arms perpendicular to the floor.",
      "Once the dumbbells are near your temples, pause for a moment, then use your triceps to extend your arms back to the starting position.",
      "Repeat this movement for the desired number of repetitions, making sure to keep your elbows in place and use your triceps to lift the dumbbells."
    ],
    "overview": "The Dumbbell Lying Floor Skull Crusher is a strength training exercise that primarily targets the triceps, enhancing muscle definition and upper body strength. It's ideal for individuals at an intermediate fitness level who are looking to add variety to their workout routine and focus on their arm muscles. This exercise is beneficial as it promotes muscle growth, improves arm stability, and can contribute to better performance in sports and daily activities that require upper body strength."
  },
  "gym-hack-squat": {
    "exerciseId": "exr_41n2hmGR8WuVfe1U",
    "sourceName": "Squat",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/QBL8IYGdYK.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/OCSQUGO/41n2hmGR8WuVfe1U__Bodyweight-Squat-(male)_Thighs-SIDE-POV_.mp4",
    "targetMuscles": [
      "QUADRICEPS",
      "GLUTEUS MAXIMUS"
    ],
    "instructions": [
      "Slowly bend your knees and lower your body as if you're about to sit on a chair, keeping your chest upright and your knees over your toes.",
      "Continue lowering yourself until your thighs are parallel or almost parallel to the floor, this is the squat position.",
      "Pause for a moment in the squat position, then push through your heels to rise back up to the starting position.",
      "Repeat this movement for the desired number of repetitions while maintaining proper form."
    ],
    "overview": "The Squat is a comprehensive lower body exercise that targets key muscle groups such as the quadriceps, hamstrings, and glutes, while also engaging the core. This exercise is suitable for individuals of all fitness levels, from beginners to advanced athletes, due to its scalable intensity and form variations. Incorporating squats into a workout routine can aid in building strength, improving balance and mobility, and enhancing overall body function and fitness."
  },
  "gym-rdl": {
    "exerciseId": "exr_41n2hn8rpbYihzEW",
    "sourceName": "Romanian Deadlift",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/3wgSOkOkH5.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/sZiAup2/41n2hn8rpbYihzEW__Dumbbell-Romanian-Deadlift_Hips.mp4",
    "targetMuscles": [
      "HAMSTRINGS",
      "GLUTEUS MAXIMUS"
    ],
    "instructions": [
      "Keep your back straight and your shoulders back as you begin to bend at the hips, pushing them back while you lower the barbell along the front of your legs.",
      "Continue lowering the barbell until it reaches mid-shin level, or until you feel a stretch in your hamstrings, making sure to keep the barbell close to your body throughout the movement.",
      "After reaching this position, pause for a moment, and then slowly reverse the movement by driving your hips forward and standing back up to the starting position, squeezing your glutes at the top.",
      "Remember to keep your core engaged and your back straight throughout the entire exercise to avoid injury."
    ],
    "overview": "The Romanian Deadlift is a highly effective strength training exercise that primarily targets the muscles of your lower back, glutes, and hamstrings. It is suitable for both beginners and advanced fitness enthusiasts as it can be modified to fit individual strength and skill levels. People might choose to incorporate this exercise into their routine due to its ability to improve overall strength, enhance muscle definition, and boost athletic performance."
  },
  "gym-leg-curl": {
    "exerciseId": "exr_41n2hnFD2bT6sruf",
    "sourceName": "Sliding Floor Bridge Curl on Towel",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/f1c1Qr2316.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/UintDRh/41n2hnFD2bT6sruf__Sliding-Floor-Bridge-Curl-on-Towel_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "HAMSTRINGS",
      "RECTUS ABDOMINIS"
    ],
    "instructions": [
      "Push your hips upward into a bridge position, keeping your upper back and shoulders on the ground, and your hands by your sides.",
      "Slowly slide your feet away from your body using the towel, extending your legs fully while keeping your hips elevated.",
      "After fully extending your legs, slowly pull your feet back towards your body, using your hamstrings and glutes to pull while maintaining the bridge position.",
      "Lower your hips back to the floor to complete one repetition, then repeat this process for the desired number of repetitions."
    ],
    "overview": "The Sliding Floor Bridge Curl on Towel is a dynamic exercise that primarily targets the hamstrings, glutes, and core, providing an effective way to strengthen and tone these areas. This exercise is suitable for individuals of all fitness levels who wish to improve their lower body strength, stability, and flexibility. People would want to perform this exercise because it not only enhances muscle tone and definition, but also improves overall balance and posture, contributing to better physical performance in day-to-day activities and sports."
  },
  "gym-bulgarian-db": {
    "exerciseId": "exr_41n2hpLLs1uU5atr",
    "sourceName": "Bulgarian Split Squat",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/HLm5e1fMdO.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/bn2Y6tf/41n2hpLLs1uU5atr__Bulgarian-Split-Squat_Thighs.mp4",
    "targetMuscles": [
      "GLUTEUS MAXIMUS",
      "QUADRICEPS"
    ],
    "instructions": [
      "Keep your chest up and your core engaged as you lower your body down into a lunge position, bending both knees to about a 90-degree angle, while ensuring your right knee doesn't go past your right foot.",
      "Push through your right heel to lift your body back up to the starting position, keeping your left foot on the bench or box.",
      "Repeat this movement for the desired number of repetitions, then switch legs and perform the same steps.",
      "Remember to maintain good posture throughout the exercise, keeping your back straight and your gaze forward."
    ],
    "overview": "The Bulgarian Split Squat is a lower body strength exercise that targets the quads, glutes, and hamstrings, while also improving balance and mobility. It's suitable for everyone from beginners to advanced athletes, as it can be modified to suit different fitness levels. People would want to perform this exercise because it helps to correct muscle imbalances, enhances athletic performance, and contributes to overall lower body strength."
  },
  "gym-cable-crunch": {
    "exerciseId": "exr_41n2hMZCmZBvQApL",
    "sourceName": "Hanging Straight Leg Raise",
    "imageUrl": "https://cdn.exercisedb.dev/media/w/images/RAFQMtW2iL.jpg",
    "videoUrl": "https://cdn.exercisedb.dev/w/videos/tICSJgV/41n2hMZCmZBvQApL__Hanging-Straight-Leg-Raise-(female)_Hips.mp4",
    "targetMuscles": [
      "RECTUS ABDOMINIS",
      "SERRATUS ANTE"
    ],
    "instructions": [
      "Keeping your legs straight and together, raise them up in front of you until they are parallel to the ground, or as high as you can comfortably go.",
      "Hold this position for a few seconds, making sure to engage your abdominal muscles.",
      "Slowly lower your legs back down to the starting position, maintaining control to avoid swinging.",
      "Repeat this process for your desired number of repetitions, ensuring to keep your core engaged throughout the exercise."
    ],
    "overview": "The Hanging Straight Leg Raise is a dynamic core exercise that primarily targets the abdominal and hip flexor muscles, enhancing core strength and stability. It is suitable for people of all fitness levels, from beginners to advanced athletes, as it can be modified to match individual fitness abilities. Individuals would want to incorporate this exercise into their routine to improve their overall balance, posture, athletic performance, and to help prevent lower back pain."
  }
};

export function getExerciseMedia(exerciseId: string): ExerciseMediaMeta | null {
  return EXERCISE_MEDIA_MAP[exerciseId] ?? null;
}
