document.addEventListener('DOMContentLoaded', () => {
    const colorNodesContainer = document.getElementById('color-nodes');
    const addColorBtn = document.getElementById('add-color');
    const textInput = document.getElementById('text-input');
    const preview = document.getElementById('preview');
    const fontSizeSlider = document.getElementById('font-size');
    const fontSizeValue = document.getElementById('font-size-value');

    let colorNodes = [];

    fontSizeSlider.addEventListener('input', (e) => {
        const size = e.target.value;
        fontSizeValue.textContent = `${size}px`;
        preview.style.fontSize = `${size}px`;
    });

    function createColorNode(color = '#000000', position = 0) {
        const nodeId = `node-${Date.now()}`;
        const node = {
            id: nodeId,
            color,
            position,
            element: document.createElement('div'),
        };

        node.element.classList.add('color-node');
        node.element.dataset.id = nodeId;
        node.element.innerHTML = `
            <input type="text" value="${color}" class="hex-input">
            <input type="color" value="${color}" class="color-picker">
            <input type="range" min="0" max="100" value="${position}" class="position-slider">
            <span class="position-value">${position}%</span>
            <button class="remove-node">X</button>
        `;

        colorNodesContainer.appendChild(node.element);
        colorNodes.push(node);

        const hexInput = node.element.querySelector('.hex-input');
        const colorPicker = node.element.querySelector('.color-picker');
        const positionSlider = node.element.querySelector('.position-slider');
        const positionValue = node.element.querySelector('.position-value');
        const removeBtn = node.element.querySelector('.remove-node');

        hexInput.addEventListener('input', (e) => {
            const newColor = e.target.value;
            if (/^#[0-9A-F]{6}$/i.test(newColor)) {
                node.color = newColor;
                colorPicker.value = newColor;
                updatePreview();
            }
        });

        colorPicker.addEventListener('input', (e) => {
            const newColor = e.target.value;
            node.color = newColor;
            hexInput.value = newColor;
            updatePreview();
        });

        positionSlider.addEventListener('input', (e) => {
            const newPosition = parseInt(e.target.value, 10);
            node.position = newPosition;
            positionValue.textContent = `${newPosition}%`;
            updatePreview();
        });

        removeBtn.addEventListener('click', () => {
            if (colorNodes.length > 1) {
                colorNodesContainer.removeChild(node.element);
                colorNodes = colorNodes.filter(n => n.id !== nodeId);
                updatePreview();
            }
        });

        return node;
    }

    function updatePreview() {
        const text = textInput.value;
        preview.innerHTML = '';

        if (text.length === 0) {
            return;
        }

        const sortedNodes = [...colorNodes].sort((a, b) => a.position - b.position);

        for (let i = 0; i < text.length; i++) {
            const letter = text[i];
            const span = document.createElement('span');
            span.textContent = letter;

            const letterPosition = (i / (text.length - 1)) * 100;
            let color = '#000000';

            if (sortedNodes.length === 1) {
                color = sortedNodes[0].color;
            } else {
                let startNode = sortedNodes[0];
                let endNode = sortedNodes[sortedNodes.length - 1];

                for (let j = 0; j < sortedNodes.length - 1; j++) {
                    if (letterPosition >= sortedNodes[j].position && letterPosition <= sortedNodes[j + 1].position) {
                        startNode = sortedNodes[j];
                        endNode = sortedNodes[j + 1];
                        break;
                    }
                }

                const range = endNode.position - startNode.position;
                const progress = (letterPosition - startNode.position) / (range || 1);
                color = interpolateColor(startNode.color, endNode.color, progress);
            }

            span.style.color = color;
            preview.appendChild(span);
        }
    }

    function interpolateColor(color1, color2, factor) {
        const c1 = hexToRgb(color1);
        const c2 = hexToRgb(color2);
        const r = Math.round(c1.r + factor * (c2.r - c1.r));
        const g = Math.round(c1.g + factor * (c2.g - c1.g));
        const b = Math.round(c1.b + factor * (c2.b - c1.b));
        return `rgb(${r}, ${g}, ${b})`;
    }

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    addColorBtn.addEventListener('click', () => {
        createColorNode('#ffffff', 100);
        updatePreview();
    });

    textInput.addEventListener('input', updatePreview);

    // Initial setup
    createColorNode('#ff0000', 0);
    createColorNode('#0000ff', 100);
    preview.style.fontSize = `${fontSizeSlider.value}px`;
    updatePreview();
});
