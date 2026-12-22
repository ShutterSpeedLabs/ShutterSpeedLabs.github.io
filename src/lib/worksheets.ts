export interface Worksheet {
  objectives: string[]
  activity: string[]
  questions: [string, string][]
}

export const worksheets: Record<string, Worksheet> = {
  'function-transformer': {
    objectives: [
      'Connect each parameter to a graph transformation.',
      'Predict the effect of a change before touching the sliders.',
    ],
    activity: [
      'Start with f(x) = x² and set a = 2, h = 1, k = −1. Sketch the result.',
      'Change only b from 1 to 2. Describe what happens.',
      'Try a = −1 and compare it with b = −1.',
    ],
    questions: [
      ['Why does b = 2 squeeze the graph horizontally?', 'Inside changes act on the input, so points are reached at half the x.'],
      ['What does a = −1 do?', 'Reflects the graph across the x-axis.'],
    ],
  },
  'unit-circle': {
    objectives: [
      'Relate the unit circle coordinates to sin θ and cos θ.',
      'Convert between degrees and radians.',
    ],
    activity: [
      'Set θ = 90° and record sin and cos.',
      'Find two angles with sin θ = 0.5.',
      'Turn on challenge mode and match the height line.',
    ],
    questions: [
      ['Why is cos θ negative in the second quadrant?', 'The x-coordinate is negative there, and cos θ is the x-coordinate.'],
      ['What is 270° in radians?', '3π/2.'],
    ],
  },
  'fractions-lab': {
    objectives: ['Recognize equivalent fractions.', 'Compare fractions with unlike denominators.'],
    activity: [
      'Make A = 1/2 and B = 2/4. What do you notice?',
      'Set A = 3/4 and B = 2/3, then compare.',
      'Match the target in challenge mode.',
    ],
    questions: [
      ['Why do 1/2 and 2/4 land on the same point?', 'They name the same amount; doubling numerator and denominator does not change the value.'],
      ['Which is larger, 4/6 or 6/8?', '6/8 (0.75 > 0.67).'],
    ],
  },
  'area-under-curve': {
    objectives: ['Approximate area with rectangles.', 'Compare left, right, midpoint and trapezoid rules.'],
    activity: [
      'With x² and n = 8, compare left and right.',
      'Set n = 50 and watch the error shrink.',
      'In challenge mode, get the smallest error with n ≤ 12.',
    ],
    questions: [
      ['Which rule usually converges fastest?', 'Midpoint and trapezoid: their error shrinks roughly like 1/n².'],
      ['Why does the left rule underestimate a rising curve?', 'Each rectangle uses the height at its left edge, which is the lowest point of the slice.'],
    ],
  },
  'projectile-motion': {
    objectives: ['Separate horizontal and vertical motion.', 'Read range and maximum height.'],
    activity: [
      'Launch at 45° and record the range.',
      'Try 30° and 60°. Compare the ranges.',
      'Switch gravity to the Moon and repeat.',
    ],
    questions: [
      ['Why is horizontal velocity constant?', 'Gravity acts only vertically, so no horizontal force is present.'],
      ['Why is the Moon range larger?', 'Lower gravity means a longer flight time for the same launch speed.'],
    ],
  },
  'wave-interference': {
    objectives: ['Relate the pattern to the ratio d/λ.', 'Identify constructive and destructive bands.'],
    activity: [
      'Set d = 3 and λ = 1.2, then count the bright bands.',
      'Double d and describe the change.',
      'Match the target pattern.',
    ],
    questions: [
      ['What makes a bright band?', 'The path difference is a whole number of wavelengths.'],
      ['What happens to the bands as λ grows?', 'They spread farther apart.'],
    ],
  },
  'circuit-builder': {
    objectives: ['Compare series and parallel resistance.', "Apply Ohm's law."],
    activity: [
      'With R₁ = R₂ = 10 Ω, compare current in series and parallel.',
      'Change R₁ to 5 Ω and read V₁ and V₂.',
      'Match the target current.',
    ],
    questions: [
      ['Why is total resistance smaller in parallel?', 'There are more paths for current, so R_eq is less than either branch.'],
      ['What stays the same in a series circuit?', 'The current through every component.'],
    ],
  },
  'force-ramp': {
    objectives: ['Resolve gravity along and perpendicular to an incline.', 'Connect net force to acceleration.'],
    activity: [
      'At 25°, record N and a.',
      'Raise the angle to 45° and compare.',
      'Increase friction until the block stays at rest.',
    ],
    questions: [
      ['Why does the normal force do no work?', 'It is perpendicular to the motion along the ramp.'],
      ['What happens to a when friction balances gravity?', 'It becomes zero and the block stops accelerating.'],
    ],
  },
  'balance-equations': {
    objectives: ['Model an equation as a balance.', 'Find the x that balances both sides.'],
    activity: [
      'Start at 2x + 3 = 9 and slide x.',
      'Find the balanced value.',
      'Use challenge mode to solve a hidden x.',
    ],
    questions: [
      ['What does it mean to solve an equation?', 'Finding the x that makes both sides equal.'],
      ['What happens to the scale when x is too small?', 'The left side is lighter, so the right side drops.'],
    ],
  },
  'coordinate-plane': {
    objectives: ['Read slope as rise over run.', 'Connect m and b to the graph.'],
    activity: [
      'Set m = 2 and read the rise/run triangle.',
      'Set m = −1 and describe the line.',
      'Match the target line.',
    ],
    questions: [
      ['What does a slope of 0 look like?', 'A horizontal line through y = b.'],
      ['What changes when b changes?', 'The line slides up or down without tilting.'],
    ],
  },
  'quadratic-explorer': {
    objectives: ['Connect a, b, c to the parabola.', 'Use the discriminant to count roots.'],
    activity: [
      'Start with x² − 4 and record the vertex and roots.',
      'Make the discriminant negative. What disappears?',
      'Match the target parabola.',
    ],
    questions: [
      ['How many roots when D = 0?', 'Exactly one repeated root at the vertex.'],
      ['What does a negative a do?', 'Opens the parabola downward.'],
    ],
  },
  'ratio-percent': {
    objectives: ['Interpret percent as a ratio out of 100.', 'Use a double number line.'],
    activity: [
      'Find 40% of 50.',
      'Keep the percent fixed and double the whole.',
      'Hit the target amount.',
    ],
    questions: [
      ['Why can many pairs give the same part?', 'Percent scales with the whole, so different pairs can have the same product.'],
      ['What is 25% of 200?', '50.'],
    ],
  },
  'circle-pi': {
    objectives: ['Estimate π from a polygon.', 'See perimeter and area converge.', 'Recognize that π is independent of r.'],
    activity: [
      'At n = 6, record p and a.',
      'Raise n to 48 and compare with the circle.',
      'Change r and watch the ratios.',
    ],
    questions: [
      ['Why does the estimate improve with more sides?', 'The polygon hugs the circle more closely.'],
      ['Does π change when the circle grows?', 'No: the ratios p/(2r) and a/r² stay the same.'],
    ],
  },
  'derivative-visualizer': {
    objectives: ['Interpret the secant slope.', 'See the limit as h → 0.'],
    activity: [
      'For x² at a = 1, set h = 3 and then h = 0.1.',
      'Compare the secant slope with the derivative.',
      'Try sin x at a = 0.',
    ],
    questions: [
      ['What does the secant slope measure?', 'The average rate of change over [a, a+h].'],
      ['Why do the lines coincide as h shrinks?', 'The average slope approaches the instantaneous slope.'],
    ],
  },
  'geometry-transformations': {
    objectives: ['Apply and combine transformations.', 'Track a vertex through each step.'],
    activity: [
      'Translate by (2, −1).',
      'Add a 90° rotation and compare the rule.',
      'Recreate the dashed shape.',
    ],
    questions: [
      ['Does order matter?', 'Yes: rotate-then-reflect usually differs from reflect-then-rotate.'],
      ['What is a reflection across y = x?', 'Swapping the coordinates: (x, y) → (y, x).'],
    ],
  },
  'probability-lab': {
    objectives: ['See the binomial shape emerge.', 'Relate the mean bin to n·p.'],
    activity: [
      'Let 100 balls drop with p = 0.5.',
      'Bias p to 0.8 and watch the peak move.',
      'Match the target mean.',
    ],
    questions: [
      ['Why is the pile bell-shaped?', 'It sums many independent left/right choices, approaching a normal curve.'],
      ['What is the expected bin when n = 10 and p = 0.3?', 'n·p = 3.'],
    ],
  },
  'data-distributions': {
    objectives: ['Compare mean and median.', 'See how outliers affect spread.'],
    activity: [
      'Record the statistics for the default data.',
      'Raise the last value to 20 and compare.',
      'Hit the target mean.',
    ],
    questions: [
      ['Which measure resists outliers?', 'The median, because it depends on position, not magnitude.'],
      ['What does a large standard deviation mean?', 'The values are spread far from the mean.'],
    ],
  },
  'optics-bench': {
    objectives: ['Use the thin-lens equation.', 'Distinguish real and virtual images.'],
    activity: [
      'At f = 15 and d₀ = 30, record dᵢ and m.',
      'Move the object inside the focal length.',
      'Place the image on the target marker.',
    ],
    questions: [
      ['Why is the image virtual when d₀ < f?', 'The rays diverge after the lens and only appear to meet on the object side.'],
      ['What does m = −1 mean?', 'Same size, inverted, real image.'],
    ],
  },
  'energy-skate-park': {
    objectives: ['Track kinetic and potential energy.', 'See friction turn energy into heat.'],
    activity: [
      'With friction 0, watch the skater climb.',
      'Add friction and compare heights.',
      'Reach the target speed.',
    ],
    questions: [
      ['Where is the speed greatest?', 'At the lowest point, where potential energy is smallest.'],
      ['Where does the lost energy go?', 'Into thermal energy (heat).'],
    ],
  },
  'collisions-lab': {
    objectives: ['Check momentum conservation.', 'Compare elastic and inelastic collisions.'],
    activity: [
      'Record p and KE for e = 1.',
      'Set e = 0 and compare KE.',
      'Match the target final velocity.',
    ],
    questions: [
      ['When is kinetic energy lost?', 'Whenever e < 1; it becomes heat, sound and deformation.'],
      ['Is momentum ever lost?', 'No: total momentum is conserved in every collision here.'],
    ],
  },
  'pendulum-springs': {
    objectives: ['Relate period to length, mass and k.', 'Compare two oscillators.'],
    activity: [
      'Record T_pend and T_spring initially.',
      'Double L and compare.',
      'Stiffen the spring and hit the target period.',
    ],
    questions: [
      ['Which pendulum variable changes the period?', 'Only length (and gravity); mass does not.'],
      ['What happens to T_spring when k doubles?', 'It shrinks by √2.'],
    ],
  },
  'sound-harmonics': {
    objectives: ['Relate harmonic number to wavelength.', 'Connect pitch to frequency.'],
    activity: [
      'At n = 3, record f and λ.',
      'Set n = 1 and compare.',
      'Play the tone and match the target.',
    ],
    questions: [
      ['Why does a longer string sound lower?', 'f = n v / 2L, so increasing L lowers the frequency.'],
      ['How many nodes does the 3rd harmonic have?', 'Four, counting both fixed ends.'],
    ],
  },
  'ph-scale': {
    objectives: ['Read the pH scale.', 'Predict indicator colours from pH.'],
    activity: [
      'Pick lemon juice, vinegar, pure water and soap solution. Record each pH.',
      'Move the pH from 2 to 12 and note when litmus changes colour.',
      'Use challenge mode to hit the target zone.',
    ],
    questions: [
      ['Is a solution with pH 3 acidic or basic?', 'Acidic, because pH < 7.'],
      ['When does phenolphthalein turn pink?', 'In basic solutions (pH above about 8.2).'],
    ],
  },
  'balancing-equations': {
    objectives: ['Count atoms on both sides.', 'Use conservation of atoms to balance equations.'],
    activity: [
      'Balance H₂ + O₂ → H₂O with the sliders.',
      'Balance the methane combustion equation.',
      'Use challenge mode for a random reaction.',
    ],
    questions: [
      ['Are atoms created during a reaction?', 'No, they are only rearranged.'],
      ['What are the coefficients for methane combustion?', '1, 2, 1, 2.'],
    ],
  },
  'atomic-explorer': {
    objectives: ['Read protons, neutrons and electrons.', 'See how electrons fill shells.'],
    activity: [
      'Build carbon, oxygen and neon. Compare their outer shells.',
      'Add neutrons and watch the mass number change.',
      'Use challenge mode to build the target element.',
    ],
    questions: [
      ['Maximum electrons in the first shell?', '2.'],
      ['Why is neon almost inert?', 'Its outer shell is full.'],
    ],
  },
  'periodic-trends': {
    objectives: ['Track atomic radius across a period.', 'Relate radius to shell and nuclear charge.'],
    activity: [
      'Sweep atomic numbers 3 to 10 and watch the radius fall.',
      'Notice the jump at sodium (11).',
      'Find the target element by atomic number.',
    ],
    questions: [
      ['Why does radius decrease across a period?', 'Nuclear charge rises while electrons enter the same shell, pulling it in.'],
      ['Largest atom in period 2?', 'Lithium.'],
    ],
  },
  'gas-laws': {
    objectives: ['Use PV = nRT.', 'Predict how volume responds to P, T and n.'],
    activity: [
      'Double the temperature at fixed pressure. What happens to V?',
      'Double the pressure. What happens to V?',
      'Reach the target volume.',
    ],
    questions: [
      ['Pressure doubles at fixed T and n: volume?', 'It halves.'],
      ['Why use kelvin for gas temperature?', 'Zero kelvin is absolute zero; ratios need an absolute scale.'],
    ],
  },
  'titration-lab': {
    objectives: ['Follow a pH curve during neutralisation.', 'Identify the equivalence point.'],
    activity: [
      'Add base in small steps and record the pH.',
      'Watch near equal volumes for the sharp jump.',
      'Stop at the equivalence volume.',
    ],
    questions: [
      ['Equivalence pH for a strong acid–strong base titration?', '7.'],
      ['Why does the indicator change sharply?', 'The pH jumps rapidly around equivalence.'],
    ],
  },
  'solutions-concentration': {
    objectives: ['Calculate molarity.', 'See dilution change concentration.'],
    activity: [
      'Fix the mass and double the volume. What happens to molarity?',
      'Change the solute. Moles per gram differ.',
      'Reach the target molarity.',
    ],
    questions: [
      ['1 mol in 500 mL is what molarity?', '2 mol/L.'],
      ['Adding solvent to a solution does what?', 'Dilutes it: molarity falls.'],
    ],
  },
  'electrolysis-water': {
    objectives: ['State the minimum decomposition voltage.', 'Measure the H₂:O₂ volume ratio.'],
    activity: [
      'Set voltage below 1.23 V. What happens?',
      'Raise the voltage and collect both gases.',
      'Stop close to the target hydrogen volume.',
    ],
    questions: [
      ['Which gas forms at the cathode?', 'Hydrogen.'],
      ['Why is the ratio 2:1?', 'Each water molecule has 2 H for every 1 O.'],
    ],
  },
  'carbon-compounds': {
    objectives: ['Write alkane formulas.', 'Compute molar mass from the chain length.'],
    activity: [
      'Set carbons from 1 to 6. Record formula and molar mass.',
      'Notice each step adds CH₂ and 14 to the mass.',
      'Build the target molar mass.',
    ],
    questions: [
      ['Formula of ethane?', 'C₂H₆.'],
      ['Molar mass of hexane (C₆H₁₄)?', '86 g/mol.'],
    ],
  },
  'mole-concept': {
    objectives: ['Define one mole.', 'Convert mass to moles.'],
    activity: [
      'Compare 18 g of water with 180 g of glucose.',
      'Change the substance and watch moles per gram change.',
      'Reach the target number of moles.',
    ],
    questions: [
      ['Particles in one mole?', '6.022×10²³.'],
      ['Mass of 2 mol NaCl (M = 58.5)?', '117 g.'],
    ],
  },
  'fourier-series': {
    objectives: ['See a waveform as a sum of sine waves.', 'Observe convergence and the Gibbs overshoot.'],
    activity: [
      'Start with the square wave and n = 1, then raise n slowly.',
      'Switch to sawtooth and compare how quickly it converges.',
      'In challenge mode, minimise the error with n ≤ 10.',
    ],
    questions: [
      ['Which harmonics does a square wave use?', 'Only the odd ones.'],
      ['Why does the overshoot persist as n grows?', 'The Gibbs phenomenon: the jump discontinuity always leaves about 9% overshoot.'],
    ],
  },
  'cell-explorer': {
    objectives: ['Compare plant and animal cells.', 'Match organelles to their functions.'],
    activity: [
      'Open an animal cell and visit each organelle.',
      'Switch to a plant cell and list what is new.',
      'Identify the hidden organelle in challenge mode.',
    ],
    questions: [
      ['Which organelles are found only in plant cells?', 'Cell wall, chloroplasts and a large central vacuole.'],
      ['What is the mitochondrion for?', 'Producing ATP, the cell energy currency.'],
    ],
  },
  'solar-system': {
    objectives: ['Relate orbital distance to period.', "Check Kepler's third law."],
    activity: [
      'Focus on Earth and note T and a.',
      'Focus on Jupiter and compare T² with a³.',
      'Find the target period in challenge mode.',
    ],
    questions: [
      ['Which planet has the shortest year?', 'Mercury, at 0.24 Earth years.'],
      ['What does T² ≈ a³ mean?', 'The square of the period is proportional to the cube of the semi-major axis.'],
    ],
  },
  'dna-genetics': {
    objectives: ['Predict offspring ratios from parent genotypes.', 'Distinguish dominant and recessive alleles.'],
    activity: [
      'Cross TT × tt and record the ratio.',
      'Cross Tt × Tt and compare.',
      'Reach the target ratio in challenge mode.',
    ],
    questions: [
      ['Why are all TT × tt offspring tall?', 'Every offspring is Tt, and T is dominant.'],
      ['What ratio does Tt × Tt give?', '3 tall : 1 short.'],
    ],
  },
  'neural-network': {
    objectives: ['See what a single neuron can and cannot learn.', 'Interpret weights as a decision boundary.'],
    activity: [
      'Load AND and find weights that give 100%.',
      'Load XOR and try the same.',
      'Reach 100% in challenge mode.',
    ],
    questions: [
      ['Why can a single neuron not solve XOR?', 'XOR needs two lines; one neuron draws only one.'],
      ['What does the bias do?', 'It shifts the boundary away from the origin.'],
    ],
  },
  'sorting-visualizer': {
    objectives: ['Compare sorting algorithms.', 'Count comparisons and swaps.'],
    activity: [
      'Shuffle 10 bars and run bubble sort.',
      'Run insertion sort on the same array.',
      'Pick the fewest-comparison sort in challenge mode.',
    ],
    questions: [
      ['Which sort is usually fastest on nearly sorted data?', 'Insertion sort.'],
      ['How many comparisons does selection sort make?', 'Roughly n²/2, regardless of order.'],
    ],
  },
  'ac-circuits': {
    objectives: ['Analyze a series RLC circuit.', 'Find the resonance frequency.'],
    activity: [
      'Sweep f and record the current.',
      'Compare X_L and X_C at f₀.',
      'Reach the target current.',
    ],
    questions: [
      ['What happens to Z at resonance?', 'It equals R, the minimum possible impedance.'],
      ['Why does the phase flip above resonance?', 'X_L becomes larger than X_C.'],
    ],
  },
  'rotational-motion': {
    objectives: ['Relate torque, inertia and angular acceleration.', 'See how mass and radius affect I.'],
    activity: [
      'Double the radius and record α.',
      'Double the mass and compare.',
      'Hit the target α.',
    ],
    questions: [
      ['Why does radius matter more than mass?', 'I depends on r² but only on m.'],
      ['What is angular momentum?', 'L = Iω.'],
    ],
  },
  'molecular-viewer': {
    objectives: ['Recognize 3D molecular shapes.', 'Connect formula to molar mass.'],
    activity: [
      'Rotate water and methane.',
      'Compare the molar masses of the six molecules.',
      'Match the target mass.',
    ],
    questions: [
      ['Why is water bent?', 'Two lone pairs push the H atoms closer than 109.5°.'],
      ['Is CO₂ polar?', 'No: the two C=O dipoles cancel in a linear shape.'],
    ],
  },
  'ecosystem': {
    objectives: ['Model predator-prey cycles.', 'See how parameters change a cycle.'],
    activity: [
      'Watch the default cycle.',
      'Raise predation b and observe.',
      'Hit the target average.',
    ],
    questions: [
      ['Why do fox numbers lag behind rabbits?', 'Foxes depend on rabbits, so their peak comes later.'],
      ['What happens if foxes die out?', 'Rabbits grow without limit in this model.'],
    ],
  },
  'electromagnetic-induction': {
    objectives: ["Relate EMF to the rate of change of flux.", "Apply Faraday's law."],
    activity: [
      'Move the magnet and watch the galvanometer needle.',
      'Double N and compare the peak EMF.',
      'Reach the target peak EMF.',
    ],
    questions: [
      ['When is the EMF zero?', 'When the flux is not changing, e.g. the magnet fully inside or far away.'],
      ["What does Lenz's law say?", 'The induced current opposes the change that caused it.'],
    ],
  },
  'half-life': {
    objectives: ['Read exponential decay.', 'Use half-life to find remaining nuclei.'],
    activity: [
      'Record N after 1, 2 and 3 half-lives.',
      'Change T and compare.',
      'Match the target percentage.',
    ],
    questions: [
      ['How much remains after 3 half-lives?', '1/8, or 12.5%.'],
      ['Does the curve ever reach zero mathematically?', 'No, it approaches zero asymptotically.'],
    ],
  },
  'photosynthesis': {
    objectives: ['Identify limiting factors.', 'Compare photosynthesis and respiration.'],
    activity: [
      'Set light to 0 and read the net rate.',
      'Raise light and watch it saturate.',
      'Reach the target net O₂.',
    ],
    questions: [
      ['What is the compensation point?', 'The light level where photosynthesis equals respiration.'],
      ['Why does the rate plateau?', 'Another factor, such as CO₂, becomes limiting.'],
    ],
  },
  'photoelectric-effect': {
    objectives: ['Relate photon energy to frequency.', 'Explain the threshold frequency.'],
    activity: [
      'Set sodium and sweep the frequency up from 4.',
      'Raise the intensity and watch the electron count.',
      'Reach the target maximum KE.',
    ],
    questions: [
      ['Why does intensity not change the maximum KE?', 'Each electron absorbs one photon; intensity changes their number, not their energy.'],
      ['What is the threshold frequency?', 'The minimum frequency with hf = φ, below which no electron is emitted.'],
    ],
  },
  'chemical-equilibrium': {
    objectives: ['Read equilibrium from a graph.', 'Relate K to the rate constants.'],
    activity: [
      'Watch the default run settle.',
      'Double k_f and observe the shift.',
      'Hit the target K.',
    ],
    questions: [
      ['What is true at equilibrium?', 'The forward and reverse rates are equal, so concentrations stop changing.'],
      ['Does the reaction stop at equilibrium?', 'No, both directions continue at equal rates.'],
    ],
  },
  'osmosis': {
    objectives: ['Predict the direction of water movement.', 'Compare plant and animal cells.'],
    activity: [
      'Set the external concentration to 90.',
      'Switch between plant and animal cells.',
      'Reach the target volume.',
    ],
    questions: [
      ['Which way does water move in a hypertonic solution?', 'Out of the cell, so it shrinks.'],
      ['Why does a plant cell not burst as easily?', 'The cell wall resists expansion.'],
    ],
  },
  'logic-gates': {
    objectives: ['Complete truth tables.', 'Read two-bit binary numbers.'],
    activity: [
      'Compare AND, OR and XOR at A = 1, B = 1.',
      'Try NOT and note it ignores B.',
      'Identify the hidden gate in challenge mode.',
    ],
    questions: [
      ['Which gate outputs 1 only when inputs differ?', 'XOR.'],
      ['What is 10 in decimal?', '2.'],
    ],
  },
  'normal-distribution': {
    objectives: ['Read z-scores.', 'Interpret p-values.'],
    activity: [
      'Set μ = 0, σ = 1, x = 2 and read z.',
      'Change σ to 2 and compare.',
      'Match the target p.',
    ],
    questions: [
      ['What does p = 0.05 mean?', 'A 5% chance of this extreme a result if H₀ is true.'],
      ['At x = μ, what is z?', '0.'],
    ],
  },
  'vectors-matrices': {
    objectives: ['Read a matrix as a linear map.', 'Connect the determinant to area.'],
    activity: [
      'Start with the identity and confirm the square.',
      'Set a = 2 and watch the stretch.',
      'Match the dashed square.',
    ],
    questions: [
      ['What does det 0 mean?', 'The map squashes the plane onto a line.'],
      ['Where does (1,0) go?', 'To the first column, (a, c).'],
    ],
  },
  'number-line': {
    objectives: ['Add and subtract on a number line.', 'Count hops.'],
    activity: ['Show 8 + 3.', 'Switch to 8 − 3.', 'Land on the target.'],
    questions: [
      ['Which way do you jump to add?', 'Right.'],
      ['Where does 8 − 3 land?', '5.'],
    ],
  },
  'place-value': {
    objectives: ['Read hundreds, tens and ones.', 'Regroup at 10.'],
    activity: ['Build 345.', 'Move from 99 to 100.', 'Build the target expanded form.'],
    questions: [
      ['How many tens are in 100?', '10.'],
      ['What is 4 hundreds + 0 tens + 7 ones?', '407.'],
    ],
  },
  'plate-tectonics': {
    objectives: ['Compare plate boundaries.', 'Link landforms to plate motion.'],
    activity: [
      'Start with convergent and name the features.',
      'Switch to divergent and compare.',
      'Match the clue list in challenge mode.',
    ],
    questions: [
      ['Where are the deepest earthquakes?', 'At subduction zones (convergent boundaries).'],
      ['What forms at a divergent boundary?', 'A ridge or rift valley, with new crust.'],
    ],
  },
  'shapes': {
    objectives: ['Name shapes by side count.', 'Count sides and corners.'],
    activity: ['Start at 5 and count the corners.', 'Add a side and name the new shape.', 'Build the target.'],
    questions: [
      ['How many sides does a hexagon have?', '6.'],
      ['Do sides and corners always match?', 'Yes, for any polygon.'],
    ],
  },
}
