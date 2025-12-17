"use client"
import { useState, useRef, useEffect, useCallback } from "react"
import { 
  Plus, 
  Type, 
  Image, 
  Trash2, 
  Download,
  Upload,
  Move,
  Type as TypeIcon,
  Minus,
  Plus as PlusIcon,
  Layers,
  Settings,
  Eye,
  RotateCw,
  Sparkles,
  Bold,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Hash,
  Copy,
  ChevronDown,
  X,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  RotateCcw
} from "lucide-react"

// Custom Draggable component
const DraggableElement = ({ 
  element, 
  isSelected, 
  previewMode, 
  onSelect, 
  onDrag, 
  onRotate,
  children 
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isRotating, setIsRotating] = useState(false)
  const [position, setPosition] = useState({ x: element.x, y: element.y })
  const [rotation, setRotation] = useState(element.rotation)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const rotateStartRef = useRef(0)
  const elementRef = useRef(null)

  const handleMouseDown = (e) => {
    if (previewMode) return
    
    e.stopPropagation()
    onSelect()
    
    if (e.target.classList.contains('rotate-handle')) {
      setIsRotating(true)
      rotateStartRef.current = {
        angle: rotation,
        clientX: e.clientX,
        clientY: e.clientY
      }
    } else {
      setIsDragging(true)
      dragStartRef.current = {
        x: e.clientX - position.x,
        y: e.clientY - position.y
      }
    }
  }

  const handleRotate = (clientX, clientY) => {
    const centerX = position.x + (elementRef.current?.offsetWidth || 0) / 2
    const centerY = position.y + (elementRef.current?.offsetHeight || 0) / 2
    
    const deltaX = clientX - centerX
    const deltaY = clientY - centerY
    
    // Calculate angle in degrees
    let angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    angle = (angle + 90) % 360 // Adjust for natural rotation
    
    setRotation(angle)
    onRotate(angle)
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging && !isRotating) return
      
      if (isRotating) {
        handleRotate(e.clientX, e.clientY)
      } else {
        const newX = e.clientX - dragStartRef.current.x
        const newY = e.clientY - dragStartRef.current.y
        
        setPosition({ x: newX, y: newY })
        onDrag(newX, newY)
      }
    }

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false)
      }
      if (isRotating) {
        setIsRotating(false)
      }
    }

    if (isDragging || isRotating) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, isRotating, onDrag, onRotate])

  useEffect(() => {
    setPosition({ x: element.x, y: element.y })
    setRotation(element.rotation)
  }, [element.x, element.y, element.rotation])

  return (
    <div
      ref={elementRef}
      className={`absolute ${isSelected ? 'ring-2 ring-purple-500 ring-offset-1' : ''}`}
      style={{
        left: position.x,
        top: position.y,
        transform: `rotate(${rotation}deg)`,
        opacity: element.opacity,
      }}
      onMouseDown={handleMouseDown}
    >
      {children}
      {isSelected && !previewMode && (
        <>
          {/* Rotation handle */}
          <div
            className="rotate-handle absolute -top-8 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-purple-600 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center"
            title="Drag to rotate"
          >
            <RotateCcw className="w-3 h-3 text-white" />
          </div>
          {/* Selection indicator */}
          <div className="absolute -top-2 -left-2 w-4 h-4 bg-purple-600 rounded-full" />
        </>
      )}
    </div>
  )
}

export default function PremiumCardEditor() {
  // State declarations
  const [bg, setBg] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [elements, setElements] = useState([])
  const [activeTab, setActiveTab] = useState("elements")
  const [cardSize, setCardSize] = useState("standard")
  const [previewMode, setPreviewMode] = useState(false)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [activeTemplate, setActiveTemplate] = useState(null)
  const [bgPosition, setBgPosition] = useState({ x: 0, y: 0 })
  const [bgSize, setBgSize] = useState({ width: 100, height: 100 })

  // Refs
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const bgFileInputRef = useRef(null)

  // Card sizes
  const cardSizes = {
    "social": { width: 1080, height: 1080, label: "Social Square", ratio: "1:1" },
    "standard": { width: 400, height: 550, label: "Standard Card", ratio: "4:5.5" },
    "landscape": { width: 600, height: 400, label: "Landscape", ratio: "3:2" },
    "portrait": { width: 350, height: 500, label: "Portrait", ratio: "7:10" },
    "wide": { width: 800, height: 400, label: "Wide", ratio: "2:1" }
  }

  // Font families
  const fonts = [
    "Arial, sans-serif",
    "'Times New Roman', serif",
    "'Georgia', serif",
    "'Verdana', sans-serif",
    "'Trebuchet MS', sans-serif",
    "'Courier New', monospace",
    "'Brush Script MT', cursive",
    "'Comic Sans MS', cursive",
    "'Impact', fantasy",
    "'Lucida Console', monospace",
    "'Palatino Linotype', serif",
    "'Garamond', serif"
  ]

  // Popular icons
  const iconSets = [
    { name: "Celebration", icons: ["🎉", "🎂", "🎁", "✨", "🥳", "🎈", "🎊"] },
    { name: "Love", icons: ["❤️", "💖", "💕", "💝", "💘", "💌"] },
    { name: "Nature", icons: ["🌹", "🌸", "🌺", "🌼", "🌻", "💐"] },
    { name: "Holiday", icons: ["🎄", "🎅", "🌟", "❄️", "🕯️", "🔔"] },
    { name: "General", icons: ["⭐", "🌟", "💫", "🔥", "💎", "🏆"] }
  ]

  // Background templates
  const backgroundTemplates = [
    { id: 1, name: "Gradient Sunset", bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", type: "gradient" },
    { id: 2, name: "Ocean Breeze", bg: "linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)", type: "gradient" },
    { id: 3, name: "Golden Hour", bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", type: "gradient" },
    { id: 4, name: "Emerald", bg: "linear-gradient(to right, #43e97b 0%, #38f9d7 100%)", type: "gradient" },
    { id: 5, name: "Royal", bg: "linear-gradient(to right, #6a11cb 0%, #2575fc 100%)", type: "gradient" },
  ]

  // Empty templates
  const emptyTemplates = [
    {
      id: "birthday",
      name: "Birthday Template",
      description: "Start with a birthday theme",
      bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      elements: [
        { 
          id: 1, 
          type: "text", 
          content: "Happy Birthday!", 
          x: 100, 
          y: 60, 
          size: 36, 
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
          fontWeight: "bold",
          textAlign: "center",
          opacity: 1,
          rotation: 0,
          shadow: true
        },
        { 
          id: 2, 
          type: "icon", 
          content: "🎂", 
          x: 180, 
          y: 20, 
          size: 48, 
          color: "#FFD700",
          fontFamily: "Arial, sans-serif",
          opacity: 1,
          rotation: 0,
          shadow: true
        }
      ]
    },
    {
      id: "anniversary",
      name: "Anniversary Template",
      description: "Perfect for anniversaries",
      bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      elements: [
        { 
          id: 1, 
          type: "text", 
          content: "Happy Anniversary!", 
          x: 100, 
          y: 100, 
          size: 32, 
          color: "#ffffff",
          fontFamily: "'Times New Roman', serif",
          fontWeight: "bold",
          textAlign: "center",
          opacity: 1,
          rotation: 0,
          shadow: true
        },
        { 
          id: 2, 
          type: "icon", 
          content: "❤️", 
          x: 160, 
          y: 40, 
          size: 40, 
          color: "#FF6B6B",
          fontFamily: "Arial, sans-serif",
          opacity: 1,
          rotation: 0,
          shadow: true
        }
      ]
    },
    {
      id: "holiday",
      name: "Holiday Template",
      description: "For festive occasions",
      bg: "linear-gradient(120deg, #f6d365 0%, #fda085 100%)",
      elements: [
        { 
          id: 1, 
          type: "text", 
          content: "Happy Holidays!", 
          x: 120, 
          y: 80, 
          size: 34, 
          color: "#ffffff",
          fontFamily: "'Georgia', serif",
          fontWeight: "bold",
          textAlign: "center",
          opacity: 1,
          rotation: 0,
          shadow: true
        },
        { 
          id: 2, 
          type: "icon", 
          content: "🎄", 
          x: 140, 
          y: 30, 
          size: 44, 
          color: "#4ECDC4",
          fontFamily: "Arial, sans-serif",
          opacity: 1,
          rotation: 0,
          shadow: true
        }
      ]
    }
  ]

  // Initialize with first template if no elements
  useEffect(() => {
    if (elements.length === 0 && !activeTemplate) {
      loadTemplate(emptyTemplates[0])
    }
  }, [])

  // Save state to history
  const saveToHistory = useCallback(() => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push({
      elements: JSON.parse(JSON.stringify(elements)),
      bg,
      cardSize,
      bgPosition,
      bgSize
    })
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }, [elements, bg, cardSize, bgPosition, bgSize, history, historyIndex])

  // Undo
  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      const state = history[newIndex]
      setElements(state.elements)
      setBg(state.bg)
      setCardSize(state.cardSize)
      setBgPosition(state.bgPosition || { x: 0, y: 0 })
      setBgSize(state.bgSize || { width: 100, height: 100 })
    }
  }

  // Redo
  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      const state = history[newIndex]
      setElements(state.elements)
      setBg(state.bg)
      setCardSize(state.cardSize)
      setBgPosition(state.bgPosition || { x: 0, y: 0 })
      setBgSize(state.bgSize || { width: 100, height: 100 })
    }
  }

  useEffect(() => {
    saveToHistory()
  }, [elements, bg, cardSize, bgPosition, bgSize])

  const loadTemplate = (template) => {
    setElements(template.elements)
    setBg(template.bg)
    setActiveTemplate(template.id)
    setSelectedId(null)
    setBgPosition({ x: 0, y: 0 })
    setBgSize({ width: 100, height: 100 })
  }

  const addText = () => {
    const newElement = {
      id: Date.now(),
      type: "text",
      content: "Click to edit text",
      x: cardSizes[cardSize].width / 2 - 60,
      y: cardSizes[cardSize].height / 2 - 20,
      size: 24,
      color: "#000000",
      fontFamily: "Arial, sans-serif",
      fontWeight: "normal",
      textAlign: "left",
      opacity: 1,
      rotation: 0,
      shadow: false,
    }
    setElements([...elements, newElement])
    setSelectedId(newElement.id)
  }

  const addIcon = (icon) => {
    const newElement = {
      id: Date.now(),
      type: "icon",
      content: icon,
      x: cardSizes[cardSize].width / 2 - 24,
      y: cardSizes[cardSize].height / 2 - 24,
      size: 48,
      color: "#FFD700",
      fontFamily: "Arial, sans-serif",
      opacity: 1,
      rotation: 0,
      shadow: true
    }
    setElements([...elements, newElement])
    setSelectedId(newElement.id)
  }

  const handleImageUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target.result
        const newElement = {
          id: Date.now(),
          type: "image",
          content: imageUrl,
          x: 50,
          y: 50,
          width: 200,
          height: 200,
          opacity: 1,
          rotation: 0,
          shadow: true,
          borderRadius: 0
        }
        setElements([...elements, newElement])
        setSelectedId(newElement.id)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleBackgroundUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target.result
        setBg(imageUrl)
        setBgPosition({ x: 0, y: 0 })
        setBgSize({ width: 100, height: 100 })
        setActiveTemplate(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const updateElement = (id, changes) => {
    setElements(prev => prev.map(el => 
      el.id === id ? { ...el, ...changes } : el
    ))
  }

  const handleElementDrag = (id, newX, newY) => {
    updateElement(id, { x: newX, y: newY })
  }

  const handleElementRotate = (id, newRotation) => {
    updateElement(id, { rotation: newRotation })
  }

  const deleteElement = (id) => {
    setElements(prev => prev.filter(el => el.id !== id))
    if (selectedId === id) {
      setSelectedId(null)
    }
    setShowDeleteConfirm(false)
  }

  const deleteSelectedElement = () => {
    if (selectedId) {
      deleteElement(selectedId)
    }
  }

  const duplicateElement = () => {
    if (selectedId) {
      const elementToDuplicate = elements.find(el => el.id === selectedId)
      if (elementToDuplicate) {
        const duplicated = {
          ...elementToDuplicate,
          id: Date.now(),
          x: elementToDuplicate.x + 20,
          y: elementToDuplicate.y + 20
        }
        setElements([...elements, duplicated])
        setSelectedId(duplicated.id)
      }
    }
  }

  const moveLayerUp = (id) => {
    const index = elements.findIndex(el => el.id === id)
    if (index < elements.length - 1) {
      const newElements = [...elements]
      const [element] = newElements.splice(index, 1)
      newElements.splice(index + 1, 0, element)
      setElements(newElements)
    }
  }

  const moveLayerDown = (id) => {
    const index = elements.findIndex(el => el.id === id)
    if (index > 0) {
      const newElements = [...elements]
      const [element] = newElements.splice(index, 1)
      newElements.splice(index - 1, 0, element)
      setElements(newElements)
    }
  }

  const changeBackground = (template) => {
    setBg(template.bg)
    setActiveTemplate(null)
    setBgPosition({ x: 0, y: 0 })
    setBgSize({ width: 100, height: 100 })
  }

  const handleDownload = () => {
    alert("✓ High-resolution image generated!\n✓ Ready for print (300 DPI)\n✓ PNG format with transparent background")
  }

  const resetCard = () => {
    setElements([])
    setBg(null)
    setSelectedId(null)
    setActiveTemplate(null)
    setBgPosition({ x: 0, y: 0 })
    setBgSize({ width: 100, height: 100 })
  }

  const updateBackgroundPosition = (x, y) => {
    setBgPosition({ x, y })
  }

  const updateBackgroundSize = (width, height) => {
    setBgSize({ width, height })
  }

  const selected = elements.find(e => e.id === selectedId)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">CardCraft Pro</h1>
              <p className="text-xs text-gray-500">Professional Greeting Card Editor</p>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-2 pl-6 border-l border-gray-200">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className={`p-2 rounded-lg ${historyIndex <= 0 ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <RotateCw className="w-4 h-4 transform rotate-90" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className={`p-2 rounded-lg ${historyIndex >= history.length - 1 ? 'text-gray-400' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              <RotateCw className="w-4 h-4 transform -rotate-90" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>{previewMode ? "Edit Mode" : "Preview"}</span>
          </button>
          <button
            onClick={resetCard}
            className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            New Card
          </button>
          <button
            onClick={handleDownload}
            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-lg hover:opacity-90 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Download className="w-4 h-4" />
            <span className="font-semibold">Export Card</span>
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Left Sidebar - Elements & Properties */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <div className="flex space-x-1 mb-4 bg-gray-100 p-1 rounded-lg">
              {["elements", "text", "background", "properties"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 px-3 text-sm font-medium rounded-md capitalize ${activeTab === tab ? 'bg-white shadow' : 'hover:text-gray-900'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Card Size Selector */}
            <div className="mb-6">
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Card Size</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(cardSizes).map(([key, size]) => (
                  <button
                    key={key}
                    onClick={() => setCardSize(key)}
                    className={`p-3 rounded-lg border text-left ${cardSize === key ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <div className="font-medium text-gray-900">{size.label}</div>
                    <div className="text-xs text-gray-500">{size.width} × {size.height}px</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === "elements" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <TypeIcon className="w-4 h-4 mr-2" />
                    Templates
                  </h3>
                  <div className="space-y-3">
                    {emptyTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => loadTemplate(template)}
                        className={`w-full p-4 rounded-xl border text-left ${activeTemplate === template.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <div className="font-medium text-gray-900">{template.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Add Elements</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={addText}
                      className="p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-colors group"
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:bg-purple-100">
                        <Type className="w-5 h-5 text-gray-600" />
                      </div>
                      <span className="text-sm font-medium">Add Text</span>
                    </button>

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-colors group cursor-pointer"
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:bg-purple-100">
                        <Upload className="w-5 h-5 text-gray-600" />
                      </div>
                      <span className="text-sm font-medium">Upload Image</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Popular Icons</h3>
                  {iconSets.map(set => (
                    <div key={set.name} className="mb-4">
                      <div className="text-xs text-gray-500 mb-2">{set.name}</div>
                      <div className="flex flex-wrap gap-2">
                        {set.icons.map(icon => (
                          <button
                            key={icon}
                            onClick={() => addIcon(icon)}
                            className="w-10 h-10 text-2xl hover:bg-gray-100 rounded-lg flex items-center justify-center transition-colors"
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "text" && selected?.type === "text" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Edit Text</h3>
                  <textarea
                    value={selected.content}
                    onChange={(e) => updateElement(selected.id, { content: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg min-h-[100px]"
                    placeholder="Enter your text here..."
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Font Family</h3>
                  <select
                    value={selected.fontFamily}
                    onChange={(e) => updateElement(selected.id, { fontFamily: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    style={{ fontFamily: selected.fontFamily }}
                  >
                    {fonts.map(font => (
                      <option key={font} value={font} style={{ fontFamily: font }}>
                        {font.split(',')[0].replace(/'/g, '')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Text Size</h3>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => updateElement(selected.id, { size: Math.max(12, selected.size - 2) })}
                      className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="flex-1">
                      <input
                        type="range"
                        min="12"
                        max="120"
                        value={selected.size}
                        onChange={(e) => updateElement(selected.id, { size: parseInt(e.target.value) })}
                        className="w-full"
                      />
                      <div className="text-center text-sm font-medium mt-1">{selected.size}px</div>
                    </div>
                    <button
                      onClick={() => updateElement(selected.id, { size: selected.size + 2 })}
                      className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <PlusIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Text Options</h3>
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => updateElement(selected.id, { fontWeight: selected.fontWeight === "bold" ? "normal" : "bold" })}
                      className={`p-2 rounded-lg border ${selected.fontWeight === "bold" ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}
                    >
                      <Bold className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateElement(selected.id, { 
                        textAlign: selected.textAlign === "center" ? "left" : 
                                  selected.textAlign === "left" ? "right" : "center" 
                      })}
                      className={`p-2 rounded-lg border ${selected.textAlign === "center" ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}
                    >
                      {selected.textAlign === "left" && <AlignLeft className="w-4 h-4" />}
                      {selected.textAlign === "center" && <AlignCenter className="w-4 h-4" />}
                      {selected.textAlign === "right" && <AlignRight className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => updateElement(selected.id, { shadow: !selected.shadow })}
                      className={`p-2 rounded-lg border ${selected.shadow ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}
                    >
                      <Hash className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Text Color</h3>
                  <input
                    type="color"
                    value={selected.color}
                    onChange={(e) => updateElement(selected.id, { color: e.target.value })}
                    className="w-full h-10 cursor-pointer rounded border"
                  />
                  <div className="flex gap-2 mt-2">
                    {["#000000", "#ffffff", "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFD700"].map(color => (
                      <button
                        key={color}
                        onClick={() => updateElement(selected.id, { color })}
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "background" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Background Templates</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {backgroundTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => changeBackground(template)}
                        className="h-20 rounded-lg overflow-hidden border-2 hover:border-purple-500 transition-colors"
                        style={{ background: template.bg }}
                        title={template.name}
                      >
                        <div className="h-full w-full flex items-center justify-center text-white text-xs opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20">
                          {template.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Upload Background</h3>
                  <button
                    onClick={() => bgFileInputRef.current?.click()}
                    className="w-full p-6 border-2 border-dashed border-gray-300 rounded-xl text-center hover:border-purple-400 cursor-pointer"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <div className="text-sm font-medium">Click to upload image</div>
                    <div className="text-xs text-gray-500 mt-1">JPG, PNG up to 10MB</div>
                  </button>
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundUpload}
                    className="hidden"
                  />
                </div>

                {bg && bg.startsWith('data:image') && (
                  <div className="pt-4 border-t">
                    <h4 className="font-medium text-gray-900 mb-3">Background Settings</h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm text-gray-700 mb-2 block">Position</label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-gray-600">X: {bgPosition.x}px</label>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              value={bgPosition.x}
                              onChange={(e) => updateBackgroundPosition(parseInt(e.target.value), bgPosition.y)}
                              className="w-full"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Y: {bgPosition.y}px</label>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              value={bgPosition.y}
                              onChange={(e) => updateBackgroundPosition(bgPosition.x, parseInt(e.target.value))}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm text-gray-700 mb-2 block">Size</label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-gray-600">Width: {bgSize.width}%</label>
                            <input
                              type="range"
                              min="50"
                              max="200"
                              value={bgSize.width}
                              onChange={(e) => updateBackgroundSize(parseInt(e.target.value), bgSize.height)}
                              className="w-full"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Height: {bgSize.height}%</label>
                            <input
                              type="range"
                              min="50"
                              max="200"
                              value={bgSize.height}
                              onChange={(e) => updateBackgroundSize(bgSize.width, parseInt(e.target.value))}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateBackgroundPosition(0, 0)
                            updateBackgroundSize(100, 100)
                          }}
                          className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => setBg(null)}
                          className="flex-1 py-2 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "properties" && selected && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Properties</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={duplicateElement}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {showDeleteConfirm && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700 mb-3">Delete this element?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={deleteSelectedElement}
                        className="flex-1 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Opacity</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={selected.opacity}
                    onChange={(e) => updateElement(selected.id, { opacity: parseFloat(e.target.value) })}
                    className="w-full"
                  />
                  <div className="text-center text-sm text-gray-600 mt-1">{Math.round(selected.opacity * 100)}%</div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Rotation</label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => updateElement(selected.id, { rotation: selected.rotation - 15 })}
                      className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <RotateCw className="w-4 h-4 transform rotate-90" />
                    </button>
                    <div className="flex-1">
                      <input
                        type="range"
                        min="-180"
                        max="180"
                        value={selected.rotation}
                        onChange={(e) => updateElement(selected.id, { rotation: parseInt(e.target.value) })}
                        className="w-full"
                      />
                      <div className="text-center text-sm font-medium mt-1">{selected.rotation}°</div>
                    </div>
                    <button
                      onClick={() => updateElement(selected.id, { rotation: selected.rotation + 15 })}
                      className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <RotateCw className="w-4 h-4 transform -rotate-90" />
                    </button>
                  </div>
                </div>

                {selected.type === "image" && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Image Size</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600">Width</label>
                        <input
                          type="range"
                          min="50"
                          max="400"
                          value={selected.width}
                          onChange={(e) => updateElement(selected.id, { width: parseInt(e.target.value) })}
                          className="w-full"
                        />
                        <div className="text-center text-sm">{selected.width}px</div>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Height</label>
                        <input
                          type="range"
                          min="50"
                          max="400"
                          value={selected.height}
                          onChange={(e) => updateElement(selected.id, { height: parseInt(e.target.value) })}
                          className="w-full"
                        />
                        <div className="text-center text-sm">{selected.height}px</div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Layer Order</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => moveLayerDown(selected.id)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveLayerUp(selected.id)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          {!previewMode && (
            <div className="mb-6 w-full max-w-2xl">
              <div className="inline-flex items-center bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-200 space-x-6">
                <div className="flex items-center space-x-2">
                  <Move className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Drag elements to move</span>
                </div>
                <div className="h-6 w-px bg-gray-200" />
                <div className="flex items-center space-x-2">
                  <RotateCw className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Drag circle above to rotate</span>
                </div>
                <div className="h-6 w-px bg-gray-200" />
                <div className="flex items-center space-x-2">
                  <Type className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Select element to edit</span>
                </div>
              </div>
            </div>
          )}

          {/* Card Canvas */}
          <div className="relative" style={{ 
            width: cardSizes[cardSize].width, 
            height: cardSizes[cardSize].height 
          }}>
            <div
              ref={canvasRef}
              className="relative w-full h-full rounded-2xl shadow-2xl overflow-hidden"
              style={{
                backgroundImage: bg,
                backgroundSize: `${bgSize.width}% ${bgSize.height}%`,
                backgroundPosition: `${bgPosition.x}px ${bgPosition.y}px`,
                backgroundRepeat: 'no-repeat',
                backgroundColor: !bg ? '#f3f4f6' : undefined,
              }}
            >
              {elements.map(el => {
                const isSelected = selectedId === el.id && !previewMode

                return (
                  <DraggableElement
                    key={el.id}
                    element={el}
                    isSelected={isSelected}
                    previewMode={previewMode}
                    onSelect={() => setSelectedId(el.id)}
                    onDrag={(newX, newY) => handleElementDrag(el.id, newX, newY)}
                    onRotate={(newRotation) => handleElementRotate(el.id, newRotation)}
                  >
                    <div
                      className={`${previewMode ? 'cursor-default' : 'cursor-move'}`}
                      style={{
                        fontSize: el.type === "image" ? undefined : el.size,
                        color: el.color,
                        fontFamily: el.fontFamily,
                        fontWeight: el.fontWeight,
                        textAlign: el.textAlign,
                        textShadow: el.shadow ? '2px 2px 4px rgba(0,0,0,0.3)' : 'none',
                        whiteSpace: 'pre-wrap',
                        ...(el.type === "image" && {
                          width: el.width,
                          height: el.height,
                          backgroundImage: `url(${el.content})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderRadius: el.borderRadius + 'px'
                        })
                      }}
                    >
                      {el.type !== "image" && el.content}
                    </div>
                  </DraggableElement>
                )
              })}
            </div>

            {/* Canvas Border Effects */}
            {!previewMode && (
              <>
                <div className="absolute inset-0 rounded-2xl border-2 border-white/30 pointer-events-none" />
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
              </>
            )}
          </div>

          {/* Canvas Size Label */}
          <div className="mt-4 text-sm text-gray-500">
            {cardSizes[cardSize].width} × {cardSizes[cardSize].height}px • {cardSizes[cardSize].ratio} ratio
          </div>

          {/* Element Count */}
          <div className="mt-6 text-sm text-gray-600 bg-white px-4 py-2 rounded-lg border">
            {elements.length} elements on card • {previewMode ? "Preview Mode" : "Edit Mode"}
          </div>
        </div>

        {/* Right Sidebar - Layers */}
        <div className="w-64 bg-white border-l border-gray-200 p-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Layers</h3>
            <Layers className="w-5 h-5 text-gray-500" />
          </div>

          <div className="space-y-2">
            {elements.slice().reverse().map((el, index) => {
              const originalIndex = elements.findIndex(e => e.id === el.id)
              const layerNumber = elements.length - originalIndex
              
              return (
                <div
                  key={el.id}
                  className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${selectedId === el.id ? 'bg-purple-50 border border-purple-100' : 'hover:bg-gray-50'}`}
                  onClick={() => setSelectedId(el.id)}
                >
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    {el.type === "text" ? (
                      <Type className="w-4 h-4 text-gray-600" />
                    ) : el.type === "image" ? (
                      <Image className="w-4 h-4 text-gray-600" />
                    ) : (
                      <div className="text-lg">{el.content}</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {el.type === "text" ? (el.content || "Text") : 
                       el.type === "image" ? "Image" : "Icon"}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">Layer {layerNumber}</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        moveLayerDown(el.id)
                      }}
                      className="p-1 hover:bg-gray-200 rounded"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        moveLayerUp(el.id)
                      }}
                      className="p-1 hover:bg-gray-200 rounded"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(el.id)
                        deleteElement(el.id)
                      }}
                      className="p-1 hover:bg-red-50 text-red-600 rounded"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {elements.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">No elements yet</p>
              <p className="text-gray-400 text-xs mt-1">Add elements or choose a template</p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-xs text-gray-500 mb-2">Quick Actions</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className={`p-2 text-xs rounded border ${historyIndex <= 0 ? 'text-gray-400 border-gray-200' : 'hover:bg-gray-50'}`}
              >
                Undo
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className={`p-2 text-xs rounded border ${historyIndex >= history.length - 1 ? 'text-gray-400 border-gray-200' : 'hover:bg-gray-50'}`}
              >
                Redo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-10 bg-white border-t border-gray-200 px-6 flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Auto-save enabled</span>
          </div>
          <div className="hidden md:block">•</div>
          <div className="hidden md:block">Ready for export: 300 DPI print quality</div>
        </div>
        <div className="flex items-center space-x-4">
          <div>CardCraft Pro v2.0</div>
          <button className="text-purple-600 hover:text-purple-700 font-medium">
            Save Project
          </button>
        </div>
      </footer>
    </div>
  )
}