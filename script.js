// MD to DOCX converter functionality with bulk support
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const dropZone = document.getElementById('drop-zone');
    const fileList = document.getElementById('file-list');
    const convertBtn = document.getElementById('convert-btn');
    const statusDiv = document.getElementById('status');
    const fileInfo = document.getElementById('file-info');

    let selectedFiles = []; // Array to hold all selected files
    let convertedFiles = []; // Array to hold converted files with their blobs

    // Event listeners
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop functionality
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        dropZone.style.borderColor = '#8fc02d'; // hopscotch green
        dropZone.style.backgroundColor = 'rgba(143, 192, 45, 0.2)';
    }

    function unhighlight() {
        dropZone.style.borderColor = '#149b9c'; // hopscotch blue
        dropZone.style.backgroundColor = 'rgba(20, 155, 156, 0.1)';
    }

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length) {
            dropZone.classList.add('active');
            setTimeout(() => {
                dropZone.classList.remove('active');
            }, 300);
            handleMultipleFiles(files);
        }
    }

    function handleFileSelect(e) {
        if (e.target.files.length) {
            handleMultipleFiles(e.target.files);
        }
    }

    function handleMultipleFiles(files) {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            // Check if file is markdown
            const ext = file.name.split('.').pop().toLowerCase();
            if (ext !== 'md' && ext !== 'markdown') {
                showStatus(`Invalid file type: ${file.name}. Please upload .md or .markdown files.`, 'error');
                continue;
            }

            // Check if file is already in the list
            const existingFile = selectedFiles.find(f => f.name === file.name && f.size === file.size);
            if (existingFile) {
                showStatus(`File ${file.name} already added.`, 'error');
                continue;
            }

            // Add file to selectedFiles array
            selectedFiles.push(file);
        }

        // Update file list display
        updateFileListDisplay();
        
        // Enable the convert button if there are files
        convertBtn.disabled = selectedFiles.length === 0;
        
        if (selectedFiles.length > 0) {
            // Show summary info for all files
            showSummaryInfo();
            // Show preview of the first file
            showPreview(selectedFiles[0]);
        }
    }

    function updateFileListDisplay() {
        // Clear the file list
        fileList.innerHTML = '';
        
        if (selectedFiles.length === 0) {
            fileList.style.display = 'none';
            return;
        }
        
        fileList.style.display = 'block';
        
        // Add each file to the list
        selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-list-item';
            
            fileItem.innerHTML = `
                <div class="file-name">${file.name}</div>
                <div class="file-size">${(file.size / 1024).toFixed(2)} KB</div>
                <div class="file-actions">
                    <button class="remove-btn" data-index="${index}">Remove</button>
                </div>
            `;
            
            fileList.appendChild(fileItem);
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removeFile(index);
            });
        });
    }

    function removeFile(index) {
        selectedFiles.splice(index, 1);
        updateFileListDisplay();
        convertBtn.disabled = selectedFiles.length === 0;
        
        if (selectedFiles.length > 0) {
            // Show summary info for all files
            showSummaryInfo();
            // Show preview of the first remaining file
            showPreview(selectedFiles[0]);
        } else {
            // Clear file info if no files left
            fileInfo.style.display = 'none';
        }
    }
    
    // Show summary information for all selected files
    function showSummaryInfo() {
        if (selectedFiles.length === 0) {
            fileInfo.style.display = 'none';
            return;
        }
        
        // Calculate total size
        const totalSize = selectedFiles.reduce((total, file) => total + file.size, 0);
        const totalSizeKB = (totalSize / 1024).toFixed(2);
        
        // Show summary info
        fileInfo.innerHTML = `
            <strong>${selectedFiles.length} file(s) selected</strong><br>
            Total size: ${totalSizeKB} KB<br>
            <span style="font-size: 0.9em;">(First file: ${selectedFiles[0].name})</span>
        `;
        fileInfo.style.display = 'block';
    }



    convertBtn.addEventListener('click', convertAllFiles);

    async function convertAllFiles() {
        if (selectedFiles.length === 0) {
            showStatus('Please select at least one file first.', 'error');
            return;
        }

        // Disable convert button during processing to prevent multiple clicks
        convertBtn.disabled = true;
        convertBtn.textContent = 'Converting...';
        showStatus(`Processing ${selectedFiles.length} file(s)...`, 'processing');
        
        // Clear previous converted files
        convertedFiles = [];

        try {
            // Process each file
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                
                showStatus(`Converting: ${file.name} (${i + 1}/${selectedFiles.length})`, 'processing');
                
                // Read the file content
                const content = await readFileContent(file);

                // Parse markdown content and convert to docx
                const doc = createDocFromMarkdown(content);

                // Generate the document as a blob
                const buffer = await window.docx.Packer.toBlob(doc);

                // Store the converted file with its original name and blob
                convertedFiles.push({
                    originalFile: file,
                    blob: buffer,
                    name: file.name.replace(/\.[^/.]+$/, '') + '.docx'
                });
            }

            showStatus(`${selectedFiles.length} file(s) converted successfully!`, 'success');
            
            // Show the results section and converted files
            showConvertedFiles();
            
            // Clear the file list after successful conversion
            selectedFiles = [];
            updateFileListDisplay();
            convertBtn.disabled = false; // Re-enable after conversion
            convertBtn.textContent = 'Convert to DOCX'; // Reset button text
            fileInfo.style.display = 'none';
        } catch (error) {
            console.error('Conversion error:', error);
            showStatus('Conversion failed: ' + error.message, 'error');
            convertBtn.disabled = false; // Re-enable button after error
            convertBtn.textContent = 'Convert to DOCX'; // Reset button text
        }
    }

    // Function to create a DOCX document from markdown content
    function createDocFromMarkdown(markdownContent) {
        // Get the selected styling mode (standard or stylist) from toggle
        const stylingModeToggle = document.getElementById('styling-mode-toggle');
        const stylingMode = (stylingModeToggle && stylingModeToggle.checked) ? 'stylist' : 'standard';

        // Split content by lines to process different elements
        const lines = markdownContent.split('\n');
        const paragraphs = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            if (line.startsWith('# ')) {
                // H1 header
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(2),
                        heading: window.docx.HeadingLevel.HEADING_1,
                    })
                );
            } else if (line.startsWith('## ')) {
                // H2 header
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(3),
                        heading: window.docx.HeadingLevel.HEADING_2,
                    })
                );
            } else if (line.startsWith('### ')) {
                // H3 header
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(4),
                        heading: window.docx.HeadingLevel.HEADING_3,
                    })
                );
            } else if (line.startsWith('#### ')) {
                // H4 header
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(5),
                        heading: window.docx.HeadingLevel.HEADING_4,
                    })
                );
            } else if (line.startsWith('> ')) {
                // Blockquote
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(2),
                        style: "Blockquote",
                    })
                );
            } else if (line.startsWith('- ') || line.startsWith('* ')) {  // Simple bullet list
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.substring(2),
                        style: "ListParagraph", // Use the ListParagraph style
                    })
                );
            } else if (line.startsWith('1. ') || /^\d+\.\s/.test(line)) {  // Simple numbered list
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: line.replace(/^\d+\.\s/, ''),
                        style: "ListParagraph", // Use the ListParagraph style
                    })
                );
            } else if (line.startsWith('```')) {
                // Code block - find the end of the code block
                let codeContent = '';
                i++; // Skip the opening ```
                while (i < lines.length && !lines[i].trim().startsWith('```')) {
                    codeContent += lines[i] + '\n';
                    i++;
                }
                // Add the code block as a paragraph
                paragraphs.push(
                    new window.docx.Paragraph({
                        text: codeContent.trim(),
                        style: "Code",
                    })
                );
            } else if (line.length === 0) {
                // Empty line - add a blank paragraph
                paragraphs.push(new window.docx.Paragraph({
                    text: "",
                }));
            } else {
                // Regular paragraph with inline markdown support
                paragraphs.push(new window.docx.Paragraph({
                    text: parseInlineMarkdown(line),
                }));
            }
        }

        // Function to parse inline markdown elements like bold, italic, links, and code
        function parseInlineMarkdown(text) {
            // This is a simplified version - in a real implementation you'd want to use
            // a more sophisticated approach to handle inline markdown
            let result = text;
            
            // Handle bold text **text** or __text__
            result = result.replace(/\*\*(.*?)\*\*|__(.*?)__/g, (match, p1, p2) => {
                const content = p1 || p2;
                return content; // For now, just return the text without markdown
            });
            
            // Handle italic text *text* or _text_
            result = result.replace(/\*(.*?)\*|_(.*?)_/g, (match, p1, p2) => {
                const content = p1 || p2;
                return content; // For now, just return the text without markdown
            });
            
            // Handle links [text](url)
            result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
                return text; // Just return the link text, ignore the URL
            });
            
            // Handle inline code `code`
            result = result.replace(/`([^`]+)`/g, (match, code) => {
                return code; // Just return the code text, ignore formatting
            });
            
            return result;
        }

        // Determine styles based on selected mode
        let docStyles = {};
        
        if (stylingMode === 'stylist') {
            // Artistic/stylish styling with readable colors on white paper
            docStyles = {
                paragraphStyles: [
                    {
                        id: "Heading1",
                        name: "Heading 1",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 36, // 18pt
                            bold: true, // Added bold back for headings
                            italics: false,
                            color: "000080", // Navy
                        },
                        paragraph: {
                            spacing: {
                                before: 360,
                                after: 120,
                            },
                        },
                    },
                    {
                        id: "Heading2", 
                        name: "Heading 2",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 28, // 14pt
                            bold: true, // Added bold back for headings
                            italics: false,
                            color: "000080", // Navy
                        },
                        paragraph: {
                            spacing: {
                                before: 240,
                                after: 100,
                            },
                        },
                    },
                    {
                        id: "Heading3",
                        name: "Heading 3", 
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 24, // 12pt
                            bold: true, // Added bold back for headings
                            italics: false,
                            color: "000080", // Navy
                        },
                        paragraph: {
                            spacing: {
                                before: 200,
                                after: 80,
                            },
                        },
                    },
                    {
                        id: "Heading4",
                        name: "Heading 4",
                        basedOn: "Normal", 
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 20, // 10pt
                            bold: true, // Added bold back for headings
                            italics: false,
                            color: "000080", // Navy
                        },
                        paragraph: {
                            spacing: {
                                before: 160,
                                after: 60,
                            },
                        },
                    },
                    {
                        id: "Normal",
                        name: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 24, // 12pt - minimum 12px when converted (24 half-points = 12pt)
                            color: "000000", // Black - readable on white paper
                            italics: false,
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                    {
                        id: "Blockquote",
                        name: "Blockquote",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Changed to Roboto font (similar to Nimbus Sans)
                            size: 24, // 12pt - minimum 12px when converted
                            italics: false,
                            color: "000000", // Black - readable on white paper
                            bold: false,
                        },
                        paragraph: {
                            indent: {
                                left: 720,
                            },
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                    {
                        id: "Code",
                        name: "Code",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Courier New", // Changed to a better code font
                            size: 24, // 12pt - minimum 12px when converted
                            color: "000000", // Black - readable on white paper
                            bold: false,
                            italics: false,
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                                before: 240,
                                after: 240,
                            },
                        },
                    },
                    {
                        id: "ListParagraph",
                        name: "List Paragraph",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Roboto", // Same as other text in stylist mode
                            size: 24, // 12pt = 12px (24 half-points)
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                ],
            };
        } else {
            // Standard styling - Times New Roman with minimum 12px font size
            docStyles = {
                paragraphStyles: [
                    {
                        id: "Heading1",
                        name: "Heading 1",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 32, // 16pt
                            bold: true,
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                before: 240,
                                after: 120,
                            },
                        },
                    },
                    {
                        id: "Heading2", 
                        name: "Heading 2",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 24, // 12pt
                            bold: true,
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                before: 200,
                                after: 100,
                            },
                        },
                    },
                    {
                        id: "Heading3",
                        name: "Heading 3", 
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 20, // 10pt
                            bold: true,
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                before: 160,
                                after: 80,
                            },
                        },
                    },
                    {
                        id: "Heading4",
                        name: "Heading 4",
                        basedOn: "Normal", 
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 16, // 8pt
                            bold: true,
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                before: 140,
                                after: 60,
                            },
                        },
                    },
                    {
                        id: "Normal",
                        name: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 24, // 12pt - minimum 12px when converted (24 half-points = 12pt)
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                    {
                        id: "Blockquote",
                        name: "Blockquote",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman",
                            size: 24, // 12pt - minimum 12px when converted
                            italics: true,
                            color: "505050", // dark gray
                        },
                        paragraph: {
                            indent: {
                                left: 720,
                            },
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                    {
                        id: "Code",
                        name: "Code",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Courier New",
                            size: 24, // 12pt - minimum 12px when converted
                            color: "000000",
                            bold: false,
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                                before: 240,
                                after: 240,
                            },
                        },
                    },
                    {
                        id: "ListParagraph",
                        name: "List Paragraph",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Times New Roman", // Same as other text in standard mode
                            size: 24, // 12pt = 12px (24 half-points)
                            color: "000000",
                        },
                        paragraph: {
                            spacing: {
                                line: 360, // 1.5 line spacing (360 twips = 1.5 lines)
                            },
                        },
                    },
                ],
            };
        }

        // Create the document with all components
        const doc = new window.docx.Document({
            sections: [{
                properties: {},
                children: paragraphs,
            }],
            styles: docStyles,
        });

        return doc;
    }

    function readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                resolve(e.target.result);
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = type;
    }

    // Show converted files in the results section
    function showConvertedFiles() {
        const resultsSection = document.getElementById('results-section');
        const convertedFilesList = document.getElementById('converted-files-list');
        
        // Clear the list
        convertedFilesList.innerHTML = '';
        
        // Add each converted file to the list
        convertedFiles.forEach((fileObj, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'converted-file-item';
            
            fileItem.innerHTML = `
                <div class="file-name">${fileObj.name}</div>
                <div class="file-actions">
                    <button class="download-btn" data-index="${index}">Download</button>
                </div>
            `;
            
            convertedFilesList.appendChild(fileItem);
        });
        
        // Add event listeners to download buttons
        document.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                downloadSingleFile(index);
            });
        });
        
        // Show the results section
        resultsSection.style.display = 'block';
    }

    // Download a single file
    function downloadSingleFile(index) {
        const fileObj = convertedFiles[index];
        if (fileObj) {
            const url = URL.createObjectURL(fileObj.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileObj.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }

    // Download all files as a ZIP
    async function downloadAllAsZip() {
        // Check if JSZip is available
        if (typeof JSZip === 'undefined') {
            showStatus('JSZip library not available for bulk download.', 'error');
            return;
        }

        const zip = new JSZip();
        
        // Add each converted file to the zip
        convertedFiles.forEach(fileObj => {
            zip.file(fileObj.name, fileObj.blob);
        });

        // Generate the zip file
        const zipBlob = await zip.generateAsync({type: 'blob'});
        
        // Create download link
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted-markdown-files.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Reset for a new conversion
    function resetForNewConversion() {
        convertedFiles = [];
        const resultsSection = document.getElementById('results-section');
        resultsSection.style.display = 'none';
        const convertedFilesList = document.getElementById('converted-files-list');
        convertedFilesList.innerHTML = '';
        
        // Enable the convert button again
        convertBtn.disabled = selectedFiles.length === 0;
        showStatus('', '');
    }

    // Initialize event listeners for the new functionality
    document.getElementById('download-all-btn').addEventListener('click', downloadAllAsZip);
    document.getElementById('new-conversion-btn').addEventListener('click', resetForNewConversion);
    
    // Add event listener for the styling mode toggle
    const stylingModeToggle = document.getElementById('styling-mode-toggle');
    if (stylingModeToggle) {
        stylingModeToggle.addEventListener('change', function() {
            // Update the label text or any visual indication based on toggle state
            const labels = document.querySelectorAll('.mode-label');
            if (labels.length >= 2) {
                if (this.checked) {
                    labels[0].style.opacity = '0.5'; // Standard label becomes less visible
                    labels[1].style.opacity = '1';    // Stylist label becomes more visible
                    labels[1].style.fontWeight = 'bold';
                    labels[0].style.fontWeight = 'normal';
                } else {
                    labels[0].style.opacity = '1';    // Standard label becomes more visible
                    labels[1].style.opacity = '0.5';  // Stylist label becomes less visible
                    labels[0].style.fontWeight = 'bold';
                    labels[1].style.fontWeight = 'normal';
                }
            }
        });
        
        // Initialize the toggle state appearance
        if (stylingModeToggle.checked) {
            const labels = document.querySelectorAll('.mode-label');
            if (labels.length >= 2) {
                labels[0].style.opacity = '0.5';
                labels[1].style.opacity = '1';
                labels[1].style.fontWeight = 'bold';
                labels[0].style.fontWeight = 'normal';
            }
        } else {
            // Ensure standard mode is visually indicated by default
            const labels = document.querySelectorAll('.mode-label');
            if (labels.length >= 2) {
                labels[0].style.opacity = '1';
                labels[1].style.opacity = '0.5';
                labels[0].style.fontWeight = 'bold';
                labels[1].style.fontWeight = 'normal';
            }
        }
    }

    // Initialize the markdown library
    marked.setOptions({
        breaks: true,
        gfm: true
    });
});