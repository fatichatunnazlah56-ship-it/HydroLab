import React, { useMemo, useRef, useState } from 'react';
import type { MoleculeGraph } from '../../types/chemistry';
import { DEGREE_PASTEL_COLORS, getNeighborsMap, validateMolecule } from '../../chemistry/valence';

interface MoleculeViewer2DProps {
  graph: MoleculeGraph;
  selectedAtomId?: string | null;
  selectedBondId?: string | null;
  connectSourceId?: string | null;
  onSelectAtom?: (atomId: string) => void;
  onSelectBond?: (bondId: string) => void;
  onMoveAtom?: (atomId: string, x: number, y: number) => void;
  showHydrogensMode?: 'condensed' | 'explicit' | 'skeleton';
  colorByDegree?: boolean;
  parentChainIds?: string[];
  numberingMap?: Record<string, number>;
  highlightMultipleBonds?: boolean;
  heightClass?: string;
  interactiveDrag?: boolean;
  fixedViewBox?: string;
}

export const MoleculeViewer2D: React.FC<MoleculeViewer2DProps> = ({
  graph,
  selectedAtomId,
  selectedBondId,
  connectSourceId,
  onSelectAtom,
  onSelectBond,
  onMoveAtom,
  showHydrogensMode = 'condensed',
  colorByDegree = false,
  parentChainIds,
  numberingMap,
  highlightMultipleBonds = false,
  heightClass = 'h-[320px]',
  interactiveDrag = false,
  fixedViewBox,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({
    x: 0,
    y: 0,
    moved: false,
  });

  const validation = useMemo(() => validateMolecule(graph), [graph]);
  const neighborsMap = useMemo(() => getNeighborsMap(graph), [graph]);
  const parentSet = useMemo(() => new Set(parentChainIds ?? []), [parentChainIds]);

  const viewBox = useMemo(() => {
    if (fixedViewBox) return fixedViewBox;
    if (graph.atoms.length === 0) return '0 0 420 300';
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const a of graph.atoms) {
      if (a.x < minX) minX = a.x;
      if (a.x > maxX) maxX = a.x;
      if (a.y < minY) minY = a.y;
      if (a.y > maxY) maxY = a.y;
    }
    const pad = showHydrogensMode === 'explicit' ? 76 : 62;
    const width = Math.max(320, maxX - minX + pad * 2);
    const height = Math.max(240, maxY - minY + pad * 2);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    return `${cx - width / 2} ${cy - height / 2} ${width} ${height}`;
  }, [fixedViewBox, graph.atoms, showHydrogensMode]);

  // Compute aromatic ring center for Benzene inner circle
  const aromaticCenter = useMemo(() => {
    if (!validation.isAromatic || graph.atoms.length !== 6) return null;
    const sx = graph.atoms.reduce((acc, a) => acc + a.x, 0) / 6;
    const sy = graph.atoms.reduce((acc, a) => acc + a.y, 0) / 6;
    const avgR =
      graph.atoms.reduce((acc, a) => acc + Math.hypot(a.x - sx, a.y - sy), 0) / 6;
    return { x: sx, y: sy, r: avgR * 0.56 };
  }, [validation.isAromatic, graph.atoms]);

  // Compute explicit H positions around each carbon
  const explicitHydrogens = useMemo(() => {
    if (showHydrogensMode !== 'explicit') return [];
    const list: { id: string; x: number; y: number; cx: number; cy: number }[] = [];
    const hDist = 42;

    for (const atom of graph.atoms) {
      const info = validation.atomsInfo[atom.id];
      if (!info || info.implicitHydrogens <= 0) continue;
      const edges = neighborsMap[atom.id] ?? [];
      const occupiedAngles = edges
        .map((e) => {
          const nb = graph.atoms.find((a) => a.id === e.neighborId);
          return nb ? Math.atan2(nb.y - atom.y, nb.x - atom.x) : 0;
        })
        .sort((a, b) => a - b);

      const hAngles: number[] = [];
      const count = info.implicitHydrogens;

      if (occupiedAngles.length === 0) {
        for (let i = 0; i < count; i++) {
          hAngles.push((i * 2 * Math.PI) / count - Math.PI / 2);
        }
      } else if (occupiedAngles.length === 1) {
        const opp = occupiedAngles[0] + Math.PI;
        if (count === 1) {
          hAngles.push(opp);
        } else if (count === 2) {
          hAngles.push(opp - 0.58, opp + 0.58);
        } else {
          hAngles.push(opp - 0.85, opp, opp + 0.85);
        }
      } else {
        // Place hydrogens in the largest angular gap(s)
        const gaps: { start: number; size: number }[] = [];
        for (let i = 0; i < occupiedAngles.length; i++) {
          const cur = occupiedAngles[i];
          const nxt =
            i + 1 < occupiedAngles.length
              ? occupiedAngles[i + 1]
              : occupiedAngles[0] + 2 * Math.PI;
          gaps.push({ start: cur, size: nxt - cur });
        }
        gaps.sort((a, b) => b.size - a.size);
        const bestGap = gaps[0];
        for (let k = 0; k < count; k++) {
          hAngles.push(bestGap.start + (bestGap.size * (k + 1)) / (count + 1));
        }
      }

      hAngles.forEach((ang, idx) => {
        list.push({
          id: `${atom.id}_H${idx}`,
          x: atom.x + hDist * Math.cos(ang),
          y: atom.y + hDist * Math.sin(ang),
          cx: atom.x,
          cy: atom.y,
        });
      });
    }
    return list;
  }, [showHydrogensMode, graph.atoms, validation.atomsInfo, neighborsMap]);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactiveDrag || !draggingId || !onMoveAtom) return;
    const dist = Math.hypot(
      e.clientX - dragStartRef.current.x,
      e.clientY - dragStartRef.current.y
    );
    if (dist > 4) {
      dragStartRef.current.moved = true;
    }
    const coords = toSvgCoords(e.clientX, e.clientY);
    onMoveAtom(draggingId, Math.round(coords.x), Math.round(coords.y));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div className="relative w-full rounded-2xl border border-[#343348]/10 lab-grid-bg overflow-hidden">
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className={`w-full ${heightClass} select-none touch-none`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Parent chain soft highlight path */}
        {parentChainIds && parentChainIds.length > 1 && (
          <g>
            {parentChainIds.slice(0, -1).map((id, idx) => {
              const a1 = graph.atoms.find((a) => a.id === id);
              const a2 = graph.atoms.find((a) => a.id === parentChainIds[idx + 1]);
              if (!a1 || !a2) return null;
              return (
                <line
                  key={`parent-${id}-${a2.id}`}
                  x1={a1.x}
                  y1={a1.y}
                  x2={a2.x}
                  y2={a2.y}
                  stroke="#D9F0E4"
                  strokeWidth={22}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              );
            })}
          </g>
        )}

        {/* Aromatic inner delocalized ring */}
        {aromaticCenter && (
          <circle
            cx={aromaticCenter.x}
            cy={aromaticCenter.y}
            r={aromaticCenter.r}
            fill="none"
            stroke="#7C6AA6"
            strokeWidth={3.2}
            strokeDasharray="6 5"
          />
        )}

        {/* Explicit C-H lines */}
        {explicitHydrogens.map((h) => (
          <line
            key={`line-${h.id}`}
            x1={h.cx}
            y1={h.cy}
            x2={h.x}
            y2={h.y}
            stroke="#B4B3C4"
            strokeWidth={2.2}
          />
        ))}

        {/* Carbon-Carbon Bonds */}
        {graph.bonds.map((bond) => {
          const a1 = graph.atoms.find((a) => a.id === bond.from);
          const a2 = graph.atoms.find((a) => a.id === bond.to);
          if (!a1 || !a2) return null;

          const dx = a2.x - a1.x;
          const dy = a2.y - a1.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          const isSelected = selectedBondId === bond.id;
          const isMultiple = bond.order === 2 || bond.order === 3;
          const strokeColor = isSelected
            ? '#8E6EC8'
            : highlightMultipleBonds && isMultiple
              ? bond.order === 3
                ? '#D96B4F'
                : '#4E86C6'
              : bond.order === 'aromatic'
                ? '#6A5894'
                : '#494760';

          const offsets =
            bond.order === 2
              ? [-4.5, 4.5]
              : bond.order === 3
                ? [-6.5, 0, 6.5]
                : [0];

          return (
            <g
              key={bond.id}
              onClick={() => onSelectBond?.(bond.id)}
              className={onSelectBond ? 'cursor-pointer' : ''}
            >
              {/* Invisible thick hit target */}
              <line
                x1={a1.x}
                y1={a1.y}
                x2={a2.x}
                y2={a2.y}
                stroke="transparent"
                strokeWidth={18}
              />
              {offsets.map((off, idx) => (
                <line
                  key={idx}
                  x1={a1.x + nx * off}
                  y1={a1.y + ny * off}
                  x2={a2.x + nx * off}
                  y2={a2.y + ny * off}
                  stroke={strokeColor}
                  strokeWidth={bond.order === 3 ? 2.6 : 3.2}
                  strokeLinecap="round"
                />
              ))}
            </g>
          );
        })}

        {/* Explicit H atoms */}
        {explicitHydrogens.map((h) => (
          <g key={h.id}>
            <circle
              cx={h.x}
              cy={h.y}
              r={13}
              fill="#FFFFFF"
              stroke="#B4B3C4"
              strokeWidth={1.8}
            />
            <text
              x={h.x}
              y={h.y + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#5A5972"
            >
              H
            </text>
          </g>
        ))}

        {/* Carbon Atoms */}
        {graph.atoms.map((atom) => {
          const info = validation.atomsInfo[atom.id];
          const isSelected = selectedAtomId === atom.id;
          const isConnectSource = connectSourceId === atom.id;
          const inParent = parentSet.has(atom.id);
          const degStyle = info ? DEGREE_PASTEL_COLORS[info.degree] : DEGREE_PASTEL_COLORS.metana;

          let fill = '#FFFFFF';
          let stroke = '#343348';
          let textColor = '#343348';

          if (colorByDegree && info) {
            fill = degStyle.fill;
            stroke = degStyle.border;
            textColor = degStyle.text;
          } else if (inParent) {
            fill = '#EBF8F0';
            stroke = '#569D77';
          }

          if (isSelected) {
            fill = '#E9DDF8';
            stroke = '#7D5AB8';
            textColor = '#343348';
          }
          if (isConnectSource) {
            fill = '#FFF2C9';
            stroke = '#D99B26';
          }

          const hCount = info?.implicitHydrogens ?? 0;
          const label =
            showHydrogensMode === 'condensed'
              ? hCount === 0
                ? 'C'
                : hCount === 1
                  ? 'CH'
                  : `CH${hCount}`
              : 'C';

          const locant = numberingMap?.[atom.id];

          return (
            <g
              key={atom.id}
              onPointerDown={(e) => {
                if (interactiveDrag) {
                  e.stopPropagation();
                  setDraggingId(atom.id);
                  dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!dragStartRef.current.moved) {
                  onSelectAtom?.(atom.id);
                }
                dragStartRef.current.moved = false;
              }}
              className={onSelectAtom || interactiveDrag ? 'cursor-pointer' : ''}
            >
              {isSelected && (
                <circle
                  cx={atom.x}
                  cy={atom.y}
                  r={27}
                  fill="#B9A3DD"
                  opacity={0.28}
                />
              )}
              <circle
                cx={atom.x}
                cy={atom.y}
                r={21}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected || isConnectSource ? 3 : 2.2}
              />

              {/* Atom label with subscript H count if condensed */}
              {showHydrogensMode === 'condensed' && hCount > 1 ? (
                <text
                  x={atom.x}
                  y={atom.y + 4.5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={textColor}
                >
                  CH
                  <tspan dy="3" fontSize="9.5">
                    {hCount}
                  </tspan>
                </text>
              ) : (
                <text
                  x={atom.x}
                  y={atom.y + 4.5}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="700"
                  fill={textColor}
                >
                  {label}
                </text>
              )}

              {/* IUPAC locant number badge */}
              {locant !== undefined && (
                <g transform={`translate(${atom.x - 18}, ${atom.y - 18})`}>
                  <circle r={9.5} fill="#343348" />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#FFFCF6"
                  >
                    {locant}
                  </text>
                </g>
              )}

              {/* Degree badge when colorByDegree is enabled */}
              {colorByDegree && info && (
                <g transform={`translate(${atom.x + 17}, ${atom.y - 17})`}>
                  <rect
                    x={-11}
                    y={-8}
                    width={22}
                    height={16}
                    rx={8}
                    fill={degStyle.border}
                  />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {degStyle.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
