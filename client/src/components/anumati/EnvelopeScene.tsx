// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import React, {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./EnvelopeScene.css";

type EnvelopePalette = {
  paper: string;
  surface: string;
  line: string;
  ink: string;
  ink2: string;
  primary: string;
  primaryWash: string;
  fail: string;
};

type EnvelopeModel = {
  plotArea: number;
  groundFootprint: number;
  totalArea: number;
  rearSetback: number;
  frontSetback: number;
  leftSetback: number;
  rightSetback: number;
  height: number;
  floors: number;
  plotWidth: number;
  plotDepth: number;
  availableWidth: number;
  availableDepth: number;
  footprintWidth: number;
  footprintDepth: number;
  footprintFront: number;
  footprintBack: number;
  allowedFront: number;
  allowedBack: number;
  allowedHeight: number;
  floorHeight: number;
  rearViolation: number;
};

type ViewName = "orbit" | "top" | "front" | "side" | "reset";

type SceneProps = {
  model: EnvelopeModel;
  palette: EnvelopePalette;
  view: ViewName;
  viewRevision: number;
};

type ConnectionInformation = {
  saveData?: boolean;
};

type NavigatorWithDeviceMemory = Navigator & {
  deviceMemory?: number;
  connection?: ConnectionInformation;
};

const readNumber = (value: unknown, fallback = 0) => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const positive = (value: unknown, fallback: number) =>
  Math.max(readNumber(value, fallback), 0);

const formatMetres = (value: number) => `${value.toFixed(2)} m`;
const formatArea = (value: number) => `${value.toFixed(1)} m²`;

function readPalette(): EnvelopePalette {
  if (typeof window === "undefined") {
    return {
      paper: "white",
      surface: "white",
      line: "currentColor",
      ink: "currentColor",
      ink2: "currentColor",
      primary: "currentColor",
      primaryWash: "white",
      fail: "currentColor",
    };
  }

  const styles = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    paper: token("--paper", "white"),
    surface: token("--surface", "white"),
    line: token("--line", "currentColor"),
    ink: token("--ink", "currentColor"),
    ink2: token("--ink-2", "currentColor"),
    primary: token("--primary", "currentColor"),
    primaryWash: token("--primary-wash", "white"),
    fail: token("--fail", "currentColor"),
  };
}

function buildModel(plan: any): EnvelopeModel {
  const plotArea = positive(plan?.plotArea, 1);
  const groundFootprint = positive(plan?.groundFootprint, plotArea * 0.45);
  const totalArea = positive(plan?.totalArea, groundFootprint);
  const rearSetback = positive(plan?.rearSetback, 1.5);
  const frontSetback = positive(plan?.frontSetback, 3);
  const leftSetback = positive(plan?.leftSetback, 1.5);
  const rightSetback = positive(plan?.rightSetback, 1.5);
  const floors = Math.max(1, Math.round(positive(plan?.floors, 1)));
  const height = positive(plan?.height, floors * 3);

  // The brief defines the illustrative plot as width = sqrt(area * 0.75),
  // with depth derived from area / width. All incoming values are metres.
  const plotWidth = Math.sqrt(plotArea * 0.75);
  const plotDepth = plotArea / Math.max(plotWidth, 0.01);
  const availableWidth = Math.max(0.4, plotWidth - leftSetback - rightSetback);
  const requiredRear = positive(plan?.allowedRearSetback, 1.5);
  const availableDepth = Math.max(0.4, plotDepth - frontSetback - requiredRear);

  // Preserve a readable footprint proportion while keeping it inside the plot
  // width. Its front edge remains at the entered front setback so a rear fail
  // is visible when the entered footprint reaches beyond the allowed envelope.
  const footprintWidth = Math.min(
    availableWidth,
    Math.sqrt(groundFootprint * 0.75)
  );
  const footprintDepth = Math.min(
    Math.max(0.4, plotDepth - frontSetback),
    Math.max(0.4, groundFootprint / Math.max(footprintWidth, 0.01))
  );
  const plotFront = -plotDepth / 2;
  const footprintBack = plotDepth / 2 - rearSetback;
  const footprintFront = footprintBack - footprintDepth;
  const allowedFront = plotFront + Math.min(frontSetback, plotDepth * 0.8);
  const allowedBack = plotDepth / 2 - Math.min(requiredRear, plotDepth * 0.8);
  const allowedHeight = Math.max(0.5, positive(plan?.allowedHeight, 15));
  const floorHeight = height / floors;

  return {
    plotArea,
    groundFootprint,
    totalArea,
    rearSetback,
    frontSetback,
    leftSetback,
    rightSetback,
    height,
    floors,
    plotWidth,
    plotDepth,
    availableWidth,
    availableDepth,
    footprintWidth,
    footprintDepth,
    footprintFront,
    footprintBack,
    allowedFront,
    allowedBack,
    allowedHeight,
    floorHeight,
    rearViolation: Math.max(0, footprintBack - allowedBack),
  };
}

function shouldUseFallback(marketing: boolean): boolean {
  if (
    marketing ||
    typeof window === "undefined" ||
    typeof document === "undefined"
  )
    return true;

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const navigatorWithMemory = navigator as NavigatorWithDeviceMemory;
  const saveData = navigatorWithMemory.connection?.saveData ?? false;
  const lowMemory =
    (navigatorWithMemory.deviceMemory ?? Number.POSITIVE_INFINITY) <= 4;
  if (reducedMotion || saveData || lowMemory) return true;

  // Keep one short-lived probe context. It is released immediately so the
  // actual Canvas remains the only long-lived WebGL context for this component.
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl", {
      failIfMajorPerformanceCaveat: true,
    });
    const available = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return !available;
  } catch {
    return true;
  }
}

function getBoxPoints(
  width: number,
  depth: number,
  y: number
): [number, number, number][] {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  return [
    [-halfWidth, y, -halfDepth],
    [halfWidth, y, -halfDepth],
    [halfWidth, y, halfDepth],
    [-halfWidth, y, halfDepth],
    [-halfWidth, y, -halfDepth],
  ];
}

function FallbackDiagram({
  model,
  palette,
}: {
  model: EnvelopeModel;
  palette: EnvelopePalette;
}) {
  const titleId = "envelope-fallback-title";
  const descriptionId = "envelope-fallback-description";
  const plotX = 64;
  const plotY = 86;
  const plotWidth = 286;
  const plotHeight = 410;
  const planScale = Math.min(
    plotWidth / model.plotWidth,
    plotHeight / model.plotDepth
  );
  const footprintWidth = model.footprintWidth * planScale;
  const footprintDepth = model.footprintDepth * planScale;
  const footprintX = plotX + (plotWidth - footprintWidth) / 2;
  const footprintY =
    plotY + (model.footprintFront + model.plotDepth / 2) * planScale;
  const allowedDepth =
    Math.max(0, model.allowedBack - model.allowedFront) * planScale;
  const allowedY =
    plotY + (model.allowedFront + model.plotDepth / 2) * planScale;
  const sectionX = 468;
  const sectionBase = 496;
  const sectionWidth = 244;
  const sectionScale = Math.min(
    sectionWidth / model.plotWidth,
    300 / Math.max(model.allowedHeight, 1)
  );
  const sectionPlotWidth = model.plotWidth * sectionScale;
  const sectionBuildingWidth = model.footprintWidth * sectionScale;
  const sectionBuildingHeight = model.height * sectionScale;
  const sectionPlotLeft = sectionX + (sectionWidth - sectionPlotWidth) / 2;
  const sectionBuildingLeft =
    sectionX + (sectionWidth - sectionBuildingWidth) / 2;
  const sectionBuildingTop = sectionBase - sectionBuildingHeight;
  const floorLines = Array.from(
    { length: model.floors + 1 },
    (_, index) =>
      sectionBuildingTop + (sectionBuildingHeight / model.floors) * index
  );
  const gridX = Array.from(
    { length: 7 },
    (_, index) => plotX + (plotWidth / 6) * index
  );
  const gridY = Array.from(
    { length: 9 },
    (_, index) => plotY + (plotHeight / 8) * index
  );
  const plotDepthLabel = formatMetres(model.plotDepth);
  const plotWidthLabel = formatMetres(model.plotWidth);
  const heightLabel = formatMetres(model.height);

  return (
    <div
      className="envelope-scene__fallback"
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <svg
        className="envelope-scene__svg"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id={titleId}>Two-dimensional envelope plan and section</title>
        <desc id={descriptionId}>
          Illustrative plan and section derived from the entered plot area,
          setbacks, footprint, floors and height.
        </desc>
        <rect x="0" y="0" width="800" height="600" fill={palette.paper} />
        <text
          className="envelope-scene__svg-kicker"
          x="64"
          y="42"
          fill={palette.ink2}
        >
          PLAN / SECTION FALLBACK
        </text>
        <text
          className="envelope-scene__svg-label"
          x="64"
          y="66"
          fill={palette.ink}
        >
          Illustrative envelope from entered values
        </text>

        {gridX.map(x => (
          <line
            key={`grid-x-${x}`}
            x1={x}
            y1={plotY}
            x2={x}
            y2={plotY + plotHeight}
            stroke={palette.line}
            strokeWidth="1"
          />
        ))}
        {gridY.map(y => (
          <line
            key={`grid-y-${y}`}
            x1={plotX}
            y1={y}
            x2={plotX + plotWidth}
            y2={y}
            stroke={palette.line}
            strokeWidth="1"
          />
        ))}
        <rect
          x={plotX}
          y={plotY}
          width={plotWidth}
          height={plotHeight}
          fill="none"
          stroke={palette.ink}
          strokeWidth="2"
        />
        <rect
          x={plotX + (plotWidth - model.availableWidth * planScale) / 2}
          y={allowedY}
          width={model.availableWidth * planScale}
          height={allowedDepth}
          fill={palette.primaryWash}
          fillOpacity="0.7"
          stroke={palette.primary}
          strokeWidth="2"
          strokeDasharray="7 5"
        />
        <rect
          x={footprintX}
          y={footprintY}
          width={footprintWidth}
          height={footprintDepth}
          fill={palette.surface}
          stroke={palette.ink}
          strokeWidth="2"
        />
        {model.rearViolation > 0 && (
          <rect
            x={footprintX}
            y={plotY + (model.allowedBack + model.plotDepth / 2) * planScale}
            width={footprintWidth}
            height={model.rearViolation * planScale}
            fill={palette.fail}
            fillOpacity="0.22"
            stroke={palette.fail}
            strokeWidth="3"
          />
        )}
        <line
          x1={plotX}
          y1={plotY - 20}
          x2={plotX + plotWidth}
          y2={plotY - 20}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={plotX}
          y1={plotY - 26}
          x2={plotX}
          y2={plotY - 14}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={plotX + plotWidth}
          y1={plotY - 26}
          x2={plotX + plotWidth}
          y2={plotY - 14}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <text
          className="envelope-scene__svg-measure"
          x={plotX + plotWidth / 2}
          y={plotY - 28}
          textAnchor="middle"
          fill={palette.ink}
        >
          {plotWidthLabel}
        </text>
        <line
          x1={plotX - 20}
          y1={plotY}
          x2={plotX - 20}
          y2={plotY + plotHeight}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={plotX - 26}
          y1={plotY}
          x2={plotX - 14}
          y2={plotY}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={plotX - 26}
          y1={plotY + plotHeight}
          x2={plotX - 14}
          y2={plotY + plotHeight}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <text
          className="envelope-scene__svg-measure"
          x={plotX - 29}
          y={plotY + plotHeight / 2}
          transform={`rotate(-90 ${plotX - 29} ${plotY + plotHeight / 2})`}
          textAnchor="middle"
          fill={palette.ink}
        >
          {plotDepthLabel}
        </text>
        <text
          className="envelope-scene__svg-note"
          x={plotX + 8}
          y={plotY + 24}
          fill={palette.primary}
        >
          allowed envelope
        </text>
        <text
          className="envelope-scene__svg-note"
          x={footprintX + 8}
          y={footprintY + footprintDepth / 2}
          fill={palette.ink}
        >
          footprint
        </text>
        {model.rearViolation > 0 && (
          <text
            className="envelope-scene__svg-note"
            x={footprintX + 8}
            y={
              plotY + (model.allowedBack + model.plotDepth / 2) * planScale + 18
            }
            fill={palette.fail}
          >
            rear wall · +{formatMetres(model.rearViolation)}
          </text>
        )}

        <line
          x1={sectionX}
          y1={sectionBase}
          x2={sectionX + sectionWidth}
          y2={sectionBase}
          stroke={palette.ink}
          strokeWidth="2"
        />
        <rect
          x={sectionPlotLeft}
          y={sectionBase - 4}
          width={sectionPlotWidth}
          height="4"
          fill={palette.line}
        />
        <rect
          x={sectionBuildingLeft}
          y={sectionBuildingTop}
          width={sectionBuildingWidth}
          height={sectionBuildingHeight}
          fill={palette.surface}
          stroke={palette.ink}
          strokeWidth="2"
        />
        <rect
          x={
            sectionBuildingLeft +
            sectionBuildingWidth -
            Math.min(14, sectionBuildingWidth * 0.14)
          }
          y={sectionBuildingTop}
          width={Math.min(14, sectionBuildingWidth * 0.14)}
          height={model.rearViolation > 0 ? sectionBuildingHeight : 0}
          fill={palette.fail}
          fillOpacity="0.9"
        />
        {floorLines.map((y, index) => (
          <line
            key={`floor-${index}`}
            x1={sectionBuildingLeft}
            y1={y}
            x2={sectionBuildingLeft + sectionBuildingWidth}
            y2={y}
            stroke={palette.line}
            strokeWidth="1"
          />
        ))}
        <line
          x1={sectionX + sectionWidth + 22}
          y1={sectionBase}
          x2={sectionX + sectionWidth + 22}
          y2={sectionBuildingTop}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={sectionX + sectionWidth + 16}
          y1={sectionBase}
          x2={sectionX + sectionWidth + 28}
          y2={sectionBase}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <line
          x1={sectionX + sectionWidth + 16}
          y1={sectionBuildingTop}
          x2={sectionX + sectionWidth + 28}
          y2={sectionBuildingTop}
          stroke={palette.ink2}
          strokeWidth="1"
        />
        <text
          className="envelope-scene__svg-measure"
          x={sectionX + sectionWidth + 31}
          y={(sectionBase + sectionBuildingTop) / 2}
          transform={`rotate(-90 ${sectionX + sectionWidth + 31} ${(sectionBase + sectionBuildingTop) / 2})`}
          textAnchor="middle"
          fill={palette.ink}
        >
          {heightLabel}
        </text>
        <text
          className="envelope-scene__svg-note"
          x={sectionX}
          y="548"
          fill={palette.ink2}
        >
          {model.floors} {model.floors === 1 ? "floor" : "floors"} ·{" "}
          {heightLabel}
        </text>
        <text
          className="envelope-scene__svg-note"
          x={sectionX}
          y={sectionBuildingTop - 16}
          fill={palette.primary}
        >
          allowed height
        </text>
        {model.rearViolation > 0 && (
          <text
            className="envelope-scene__svg-note"
            x={sectionBuildingLeft + sectionBuildingWidth - 80}
            y={sectionBuildingTop + 20}
            textAnchor="end"
            fill={palette.fail}
          >
            rear wall
          </text>
        )}
        <text
          className="envelope-scene__svg-kicker"
          x="468"
          y="42"
          fill={palette.ink2}
        >
          SECTION
        </text>
      </svg>
      <p className="envelope-scene__fallback-label">
        2D fallback shown for this device or preference.
      </p>
    </div>
  );
}

const LazyThreeScene = lazy(async () => {
  const [
    { Canvas, useThree },
    { ContactShadows },
    { Line },
    { OrbitControls },
  ] = await Promise.all([
    import("@react-three/fiber"),
    import("@react-three/drei/core/ContactShadows.js"),
    import("@react-three/drei/core/Line.js"),
    import("@react-three/drei/core/OrbitControls.js"),
  ]);

  function ViewController({
    model,
    view,
    controlsRef,
    viewRevision,
  }: {
    model: EnvelopeModel;
    view: ViewName;
    controlsRef: React.RefObject<any>;
    viewRevision: number;
  }) {
    const { camera, size, invalidate } = useThree();
    const targetY = model.allowedHeight / 2;

    useEffect(() => {
      const controls = controlsRef.current;
      if (!controls) return;

      // Fit a bounding sphere in the narrower field of view, including phones.
      const radius =
        Math.hypot(model.plotWidth, model.plotDepth, model.allowedHeight) / 2;
      const aspect = size.width / Math.max(size.height, 1);
      const halfFov = Math.min(
        (42 * Math.PI) / 360,
        Math.atan(Math.tan((42 * Math.PI) / 360) * aspect)
      );
      const distance = (radius / Math.sin(halfFov)) * 1.18;
      if (view === "top") camera.position.set(0, targetY + distance, 0.01);
      else if (view === "front") camera.position.set(0, targetY, -distance);
      else if (view === "side") camera.position.set(distance, targetY, 0);
      else
        camera.position.set(
          distance * 0.65,
          targetY + distance * 0.5,
          distance * 0.8
        );
      controls.target.set(0, targetY, 0);
      controls.update();
      camera.updateProjectionMatrix();
      invalidate();
    }, [
      camera,
      model.allowedHeight,
      model.plotDepth,
      model.plotWidth,
      targetY,
      view,
      viewRevision,
      size.width,
      size.height,
      invalidate,
    ]);

    return null;
  }

  function ThreeScene({ model, palette, view, viewRevision }: SceneProps) {
    const controlsRef = useRef<any>(null);
    const plotPoints = getBoxPoints(model.plotWidth, model.plotDepth, 0.04);
    const envelopeDepth = Math.max(0.4, model.allowedBack - model.allowedFront);
    const envelopeCenter = (model.allowedFront + model.allowedBack) / 2;
    const buildingCenter = (model.footprintFront + model.footprintBack) / 2;
    const buildingBack = model.footprintBack;
    const rearWallDepth = Math.max(
      0.035,
      Math.min(0.12, model.footprintDepth * 0.035)
    );
    const gridSize = Math.max(model.plotWidth, model.plotDepth) * 1.3;
    const gridDivisions = Math.max(8, Math.round(gridSize / 1.5));

    return (
      <Canvas
        className="envelope-scene__canvas"
        dpr={[1, 1.5]}
        frameloop="demand"
        camera={{
          position: [
            model.plotWidth * 1.45,
            model.allowedHeight * 1.15,
            model.plotDepth * 1.55,
          ],
          fov: 42,
          near: 0.1,
          far: 250,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ViewController
          model={model}
          view={view}
          viewRevision={viewRevision}
          controlsRef={controlsRef}
        />
        <color attach="background" args={[palette.paper]} />
        <ambientLight intensity={1.15} />
        <directionalLight
          position={[model.plotWidth, model.allowedHeight * 2, model.plotDepth]}
          intensity={2.1}
          castShadow
        />
        <gridHelper
          args={[gridSize, gridDivisions, palette.line, palette.line]}
          position={[0, 0.02, 0]}
        />
        <Line points={plotPoints} color={palette.ink} lineWidth={1.4} />
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[model.plotWidth, model.plotDepth]} />
          <meshStandardMaterial
            color={palette.paper}
            roughness={1}
            metalness={0}
            transparent
            opacity={0.7}
          />
        </mesh>
        <mesh position={[0, model.allowedHeight / 2, envelopeCenter]}>
          <boxGeometry
            args={[model.availableWidth, model.allowedHeight, envelopeDepth]}
          />
          <meshBasicMaterial
            color={palette.primary}
            wireframe
            transparent
            opacity={0.66}
          />
        </mesh>
        <Line
          points={[
            [-model.availableWidth / 2, 0.08, model.allowedFront],
            [model.availableWidth / 2, 0.08, model.allowedFront],
          ]}
          color={palette.primary}
          lineWidth={2}
        />
        {Array.from({ length: model.floors }, (_, index) => {
          const floorY = model.floorHeight * (index + 0.5);
          return (
            <mesh
              key={`floor-${index}`}
              position={[0, floorY, buildingCenter]}
              castShadow
            >
              <boxGeometry
                args={[
                  model.footprintWidth,
                  model.floorHeight * 0.94,
                  model.footprintDepth,
                ]}
              />
              <meshStandardMaterial
                color={palette.surface}
                roughness={0.88}
                metalness={0}
              />
            </mesh>
          );
        })}
        {model.rearViolation > 0 && (
          <mesh
            position={[0, model.height / 2, buildingBack + rearWallDepth / 2 + 0.01]}
            castShadow
          >
            <boxGeometry
              args={[model.footprintWidth, model.height, rearWallDepth]}
            />
            <meshStandardMaterial
              color={palette.fail}
              roughness={0.88}
              metalness={0}
            />
          </mesh>
        )}
        <ContactShadows
          position={[0, 0.035, 0]}
          opacity={0.2}
          scale={gridSize * 0.8}
          blur={2.4}
          far={model.allowedHeight * 1.4}
          resolution={256}
        />
        <OrbitControls
          ref={controlsRef}
          enableDamping={false}
          enablePan={false}
          minDistance={Math.min(model.plotWidth, model.plotDepth) * 0.8}
          maxDistance={
            Math.max(model.plotWidth, model.plotDepth, model.allowedHeight) * 5
          }
        />
      </Canvas>
    );
  }

  return { default: ThreeScene };
});

class SceneBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function EnvelopeToolbar({
  view,
  onViewChange,
}: {
  view: ViewName;
  onViewChange: (view: ViewName) => void;
}) {
  const controls: { value: ViewName; label: string }[] = [
    { value: "top", label: "Top" },
    { value: "front", label: "Front" },
    { value: "side", label: "Side" },
    { value: "reset", label: "Reset" },
  ];

  return (
    <div
      className="envelope-scene__toolbar"
      role="group"
      aria-label="Envelope camera controls"
    >
      <span className="envelope-scene__toolbar-label">View</span>
      {controls.map(control => (
        <button
          key={control.value}
          className="envelope-scene__control"
          type="button"
          aria-label={`Show ${control.label.toLowerCase()} envelope view`}
          aria-pressed={view === control.value}
          onClick={() => onViewChange(control.value)}
        >
          {control.label}
        </button>
      ))}
      <span className="envelope-scene__toolbar-hint">
        Drag to orbit · scroll to zoom
      </span>
    </div>
  );
}

export default function EnvelopeScene({
  plan,
  marketing = false,
}: {
  plan: any;
  marketing?: boolean;
}) {
  const model = useMemo(() => buildModel(plan), [plan]);
  const [palette, setPalette] = useState(readPalette);
  useEffect(() => {
    const observer = new MutationObserver(() => setPalette(readPalette()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);
  const [view, setView] = useState<ViewName>("orbit");
  const [viewRevision, setViewRevision] = useState(0);
  const [fallback, setFallback] = useState(true);

  useEffect(() => {
    setFallback(shouldUseFallback(marketing));
  }, [marketing]);

  const diagramFallback = <FallbackDiagram model={model} palette={palette} />;

  return (
    <section
      className={`envelope-scene${marketing ? " envelope-scene--marketing" : ""}`}
      aria-label="Building envelope"
    >
      {!marketing && !fallback && (
        <EnvelopeToolbar
          view={view}
          onViewChange={next => {
            setView(next);
            setViewRevision(n => n + 1);
          }}
        />
      )}
      <div
        className="envelope-scene__stage"
        role="region"
        aria-label="Computed plot envelope diagram"
      >
        {fallback ? (
          diagramFallback
        ) : (
          <SceneBoundary fallback={diagramFallback}>
            <Suspense fallback={diagramFallback}>
              <LazyThreeScene
                model={model}
                palette={palette}
                view={view}
                viewRevision={viewRevision}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <div className="envelope-scene__summary" aria-label="Envelope values">
        <div>
          <span>Plot</span>
          <strong>{formatArea(model.plotArea)}</strong>
        </div>
        <div>
          <span>Ground footprint</span>
          <strong>{formatArea(model.groundFootprint)}</strong>
        </div>
        <div>
          <span>Total area</span>
          <strong>{formatArea(model.totalArea)}</strong>
        </div>
        <div>
          <span>Height</span>
          <strong>{formatMetres(model.height)}</strong>
        </div>
        <div>
          <span>Setbacks</span>
          <strong>
            {formatMetres(model.frontSetback)} /{" "}
            {formatMetres(model.rearSetback)}
          </strong>
        </div>
      </div>
      <p className="envelope-scene__source">
        Derived from entered plan data · not survey geometry
      </p>
    </section>
  );
}
