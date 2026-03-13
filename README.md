# Pumping Lemma Visualizer

An interactive web application that visually demonstrates the **Pumping Lemma for Regular Languages**.

The tool allows users to input a language and a string, generate possible splits of the string into **x, y, z**, and observe how pumping the substring **y** affects membership of the string in the language.

---

## Live Demo Link

https://rishabh1317.github.io/pumping-lemma-visualizer/

---

## Features

- Input a language example
- Enter a string to test
- Generate possible splits of the string into **x, y, z**
- Visualize the string using colored blocks
- Pump the substring **y** using a slider
- Check whether the pumped string belongs to the language

---

## Visualization Concept

The tool demonstrates the Pumping Lemma:

If a language **L** is regular, then there exists a pumping length **p** such that any string **s** in **L** with \|s\| ≥ p can be written as:

s=xyz

Where:

- \|xy\| ≤ p
- \|y\| > 0
- xyⁱz ∈ L for all i ≥ 0

This project allows users to interactively explore how repeating **y** affects the string.

---

## Technologies Used

- React.js
- JavaScript
- CSS
- HTML

---

## Author

Rishabh Sharma
