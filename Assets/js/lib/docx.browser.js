// docx.browser.js - Simple offline version placeholder
// In a real implementation, this would contain the actual docx library code
// For now, we're creating a minimal implementation that simulates the functionality

(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.docx = global.docx || {}));
})(this, (function (exports) { 'use strict';

  // Simple implementation of required docx features
  const Document = function(config) {
    this.config = config;
  };

  const Paragraph = function(config) {
    this.config = config;
  };

  const HeadingLevel = {
    HEADING_1: 1,
    HEADING_2: 2,
    HEADING_3: 3,
    HEADING_4: 4
  };

  const Packer = {
    toBlob: function(doc) {
      // In a real implementation, this would build a DOCX file
      // For this offline version, we'll return a simple promise with a placeholder
      return Promise.resolve(new Blob(['DOCX content placeholder'], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    },
    
    toBuffer: function(doc) {
      // Return a buffer with a simple placeholder
      return Promise.resolve(new Uint8Array([68, 79, 67, 88, 32, 112, 108, 97, 99, 101, 104, 111, 108, 100, 101, 114])); // "DOCX placeholder" in ASCII
    }
  };

  const LevelFormat = {
    BULLET: 'bullet',
    DECIMAL: 'decimal',
    LOWER_LETTER: 'lowerLetter',
    LOWER_ROMAN: 'lowerRoman'
  };

  const AlignmentType = {
    LEFT: 'left',
    CENTER: 'center',
    RIGHT: 'right',
    BOTH: 'both'
  };

  const AbstractNumbering = function(config) {
    this.config = config;
  };

  const Numbering = function(config) {
    this.config = config;
  };

  const List = function(config) {
    this.config = config;
  };

  exports.Document = Document;
  exports.Paragraph = Paragraph;
  exports.HeadingLevel = HeadingLevel;
  exports.Packer = Packer;
  exports.LevelFormat = LevelFormat;
  exports.AlignmentType = AlignmentType;
  exports.AbstractNumbering = AbstractNumbering;
  exports.Numbering = Numbering;
  exports.List = List;

  Object.defineProperty(exports, '__esModule', { value: true });

}));