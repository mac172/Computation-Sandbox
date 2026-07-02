# Computation Sandbox

> **Build better primitives, not bigger systems.**
>
> Complex systems should emerge from composition—not specialization.

Sandbox is an experimental visual computation platform built around a simple idea:

**The engine should understand computation, not domains.**

Instead of building separate systems for machine learning, physics, mathematics, graphics, or simulations, Sandbox provides reusable computational primitives that can be composed into larger systems.

The engine knows nothing about AI.

The engine knows nothing about physics.

Those capabilities emerge from nodes.

---

# Philosophy

Most visual programming tools eventually become collections of domain-specific features.

Sandbox takes a different approach.

The execution engine understands only:

- Nodes
- Ports
- Connections
- Values
- Execution

Everything else belongs to reusable nodes.

Instead of adding:

```
Neural Network Node
```

we prefer:

```
Linear Layer
Activation
Loss
Optimizer
Trainer
```

Instead of:

```
Black Hole Node
```

we prefer:

```
Mass
Gravity
Vector
Integrator
Renderer
```

The goal is simple:

> **Protect the engine. Expand the ecosystem.**

---

# Core Principles

## Unix Philosophy

Each component should do one thing well.

The execution engine executes graphs.

Nodes perform computations.

UI renders information.

No component should understand another domain.

---

## LEGO Philosophy

Every node should be reusable.

Small building blocks create larger systems.

Complexity should emerge naturally from composition.

---

## Stable Interfaces

The engine should rarely change.

New capabilities should come from writing new nodes rather than modifying the core.

If someone wants to build something completely new five years from now, they should only need to write new nodes.

---

# Current Features

- Visual node editor
- Graph execution engine
- Type validation
- Node registry
- Tensor operations
- Basic machine learning primitives
- Dataset nodes
- Visualization nodes
- Extensible node plugin architecture

---

# Current Machine Learning Primitives

The ML system is intentionally minimal.

Rather than providing high-level algorithms, it exposes reusable building blocks.

Current primitives include:

- Tensor operations
- Linear layer
- Sequential model
- SGD optimizer
- Mean Squared Error loss
- Basic trainer

These are enough to demonstrate how machine learning systems are composed.

---

# Project Structure

```
src/lib/

├── engine/
│   ├── executionEngine.ts
│   ├── graphCompiler.ts
│   ├── nodeRegistry.ts
│   ├── tensorOps.ts
│   ├── nodes/
│   └── ml/
│
├── components/
│
├── explorer/
│
├── services/
│
└── stores/
```

The engine remains intentionally small.

Most future work should happen by adding new nodes rather than changing the engine itself.

---

# Roadmap

The long-term goal is to support many computational domains without changing the execution engine.

Possible ecosystems include:

- Machine Learning
- Physics
- Mathematics
- Simulations
- Robotics
- Audio Processing
- Image Processing
- Data Science
- Networks
- Agent Systems

Each should be built from reusable primitives.

---

# Contributing

One of the primary goals of this project is to make contribution approachable.

Creating a node should require understanding only a small interface:

```ts
execute()

inputs

outputs

parameters
```

You shouldn't need to understand the execution engine to contribute.

Future documentation will include guides for:

- Creating nodes
- Building plugins
- Writing graph recipes
- Sharing reusable components

---

# Design Questions

Before adding a feature, ask:

- Does this make the engine more generic?
- Is this a reusable primitive?
- Can this be composed into multiple systems?
- Does this increase capability or only increase code?
- Can this be implemented as a node instead of changing the engine?

These questions help keep the architecture simple over time.

---

# Vision

We don't want to build software that supports AI.

We want to build software that supports **computation**.

Machine learning is one expression of computation.

Physics is another.

Mathematics is another.

The engine remains unchanged.

Only the nodes evolve.

---

# North Star

> **The engine should become simpler as the ecosystem becomes richer.**
>
> Protect the primitives.
>
> Protect the interfaces.
>
> Let complexity emerge through composition.

---

## License

This repository is licensed under the MIT License.

