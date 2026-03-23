const React = require('react');
const { View } = require('react-native');

const Svg = ({ children }) => React.createElement(View, null, children);
const Circle = () => null;
const Path = () => null;
const G = ({ children }) => React.createElement(View, null, children);

module.exports = { default: Svg, Svg, Circle, Path, G };
