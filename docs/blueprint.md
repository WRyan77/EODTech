# **App Name**: Circuit Puzzles

## Core Features:

- Interactive Game World: Displays the 8x6 grid map with all tile types (Safe Path, Hazard, Start, Power Core) and the robot in its current state.
- Drag-and-Drop Instruction Editor: Provides a user-friendly interface for players to build a sequence of commands (Move Forward, Turn Left, Turn Right, Activate) by dragging and dropping instruction blocks into a vertical stack.
- Robot Execution Engine: Interprets the player's programmed instruction sequence and executes each command sequentially, updating the robot's position, facing direction, and animations within the game world.
- Game Logic & State Management: Manages the robot's internal state (position, direction), detects interactions with different tile types (e.g., hazard zone), and determines success or failure conditions based on the game rules.
- Visual Feedback & Animation System: Plays various robot animations (idle, move, turn, confused, celebrate) and provides UI feedback, such as highlighting the currently executing instruction block and dimming completed ones.
- Level Progression & Reward System: Manages the transition to the 'win sequence' upon successful level completion, triggering celebratory animations, 'Power Restored!' message, and unlocking new robot parts and future instruction blocks (e.g., 'Repeat' for Level 2).

## Style Guidelines:

- Primary interactive color: An electric blue (#5E8FDA) is chosen for its clear luminosity against dark backgrounds, embodying a modern, technical feel for buttons and active states.
- Background color: A very dark, desaturated blue-gray (#222528) establishes a mood fitting a dim, futuristic robot city, allowing brighter UI elements to pop.
- Accent color: A rich, analogous violet (#8C47EE) provides vibrant highlight and glow effects, aligning with the 'soft neon accents' concept described for the world design.
- Body and headline font: 'Space Grotesk' (sans-serif) for its computerized, techy, and scientific aesthetic, perfectly suiting a robot programming game for both instructional text and titles.
- Utilize clean, geometric line icons for instructional blocks (e.g., up arrow, curved left arrow, lightning bolt) and robot states, maintaining a modern and easily parsable visual language.
- A clear two-column layout with the interactive game world grid occupying the left side, and a dedicated drag-and-drop instruction builder panel with a vertical block stack on the right side.
- Fluid robot animations for movements (rolling, turning), expressive states (idle bounce, confused, celebrate), and subtle UI transitions for instructional highlighting to provide immediate and intuitive feedback to the player.