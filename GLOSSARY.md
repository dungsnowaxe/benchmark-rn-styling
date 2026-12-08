# Styling benchmarks

This project compares the performance of styling engines for specific mobile screen interactions.

## Language

**Styling engine**  
The library or built-in styling system an app uses to express and apply a screen's appearance.

**Benchmark scenario**  
A screen with a defined starting state, input workload and expected visible behavior shared by every **styling engine** under comparison.

**Benchmark run**  
One execution of a **benchmark scenario** with one **styling engine** on one device.

**Comparison round**  
A group of **benchmark runs** in which every **styling engine** executes the same **benchmark scenario** once on the same device.

**Workload replay**  
The same initial data and sequence of scheduled input events supplied to each **benchmark run** in a comparison. Each event specifies when it is due, which rows it affects and what values they receive.
