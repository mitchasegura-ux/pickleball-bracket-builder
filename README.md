# Pickleball Bracket Builder

A tool to generate fair round-robin pickleball brackets with support for mixed-gender and same-gender rounds.

## Features
- **Customizable Setup**: Configure number of players (men/women), courts, and total rounds.
- **Smart Scheduling**: Generates a balanced schedule alternating between Mixed and Same-Gender rounds.
- **Interactive Editor**: Drag-and-drop player names to swap positions and reassign courts via dropdowns.
- **Save & Load**: Export your current bracket configuration to a JSON file and reload it later to continue editing or printing.
- **Print-Ready**: Optimized print view with custom bracket naming and dating.

## Getting Started

### Installation
```bash
npm install
```

### Running Locally
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

## How it Works
The builder uses a scheduling algorithm to ensure players are distributed across courts and rounds fairly. You can manually tweak the results using the interactive schedule view before printing the final bracket.
