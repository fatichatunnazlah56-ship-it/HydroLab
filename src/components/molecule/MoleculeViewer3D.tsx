import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, ZoomIn, ZoomOut, Eye } from 'lucide-react';
import type { CarbonDegree, MoleculeGraph } from '../../types/chemistry';
import { buildMolecule3D } from '../../chemistry/layout';
import { validateMolecule } from '../../chemistry/valence';

interface MoleculeViewer3DProps {
  graph: MoleculeGraph;
  selectedAtomId?: string | null;
  selectedBondId?: string | null;
  onSelectAtom?: (atomId: string) => void;
  onSelectBond?: (bondId: string) => void;
  highlightMultipleBonds?: boolean;
  colorByDegree?: boolean;
  parentChainIds?: string[];
  heightClass?: string;
  showLabels?: boolean;
}

const DEGREE_HEX: Record<CarbonDegree, number> = {
  metana: 0xb9a3dd,
  primer: 0xa9cbb7,
  sekunder: 0x9ec5f0,
  tersier: 0xf4d58d,
  kuartener: 0xf5b89a,
};

export const MoleculeViewer3D: React.FC<MoleculeViewer3DProps> = ({
  graph,
  selectedAtomId,
  selectedBondId,
  onSelectAtom,
  onSelectBond,
  highlightMultipleBonds = false,
  colorByDegree = false,
  parentChainIds,
  heightClass = 'h-[340px]',
  showLabels = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const initialCamPos = useRef(new THREE.Vector3(0, 1.4, 6.2));
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);

  const molecule3D = useMemo(() => buildMolecule3D(graph), [graph]);
  const validation = useMemo(() => validateMolecule(graph), [graph]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfffcf6);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    // Compute bounding radius to frame molecule comfortably
    let maxDist = 2.2;
    for (const a of molecule3D.atoms) {
      const d = Math.hypot(a.position.x, a.position.y, a.position.z);
      if (d + 1.4 > maxDist) maxDist = d + 1.4;
    }
    const camZ = Math.max(5.2, maxDist * 2.15);
    initialCamPos.current.set(0.4, 1.1, camZ);
    camera.position.copy(initialCamPos.current);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.minDistance = 2.5;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    // Soft studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff8ef, 1.15);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdcebfa, 0.55);
    fillLight.position.set(-6, -4, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe9ddf8, 0.45);
    rimLight.position.set(0, 4, -7);
    scene.add(rimLight);

    // Subtle ground grid / stage ring
    const grid = new THREE.GridHelper(12, 16, 0xdcd5ec, 0xf1ecf8);
    grid.position.y = -2.4;
    scene.add(grid);

    const atomGroup = new THREE.Group();
    const bondGroup = new THREE.Group();
    scene.add(bondGroup);
    scene.add(atomGroup);

    const clickableMeshes: THREE.Mesh[] = [];
    const atomPosMap = new Map<string, THREE.Vector3>();
    const parentSet = parentChainIds ? new Set(parentChainIds) : null;

    // Create atom spheres
    const cGeo = new THREE.SphereGeometry(0.42, 32, 24);
    const hGeo = new THREE.SphereGeometry(0.26, 24, 18);

    for (const atom of molecule3D.atoms) {
      const pos = new THREE.Vector3(atom.position.x, atom.position.y, atom.position.z);
      atomPosMap.set(atom.id, pos);

      const isCarbon = atom.element === 'C';
      let color = isCarbon ? 0x3b3a4f : 0xf4f5f8;
      let emissive = 0x000000;

      if (isCarbon) {
        const isSelected = selectedAtomId === atom.id;
        if (isSelected) {
          color = 0xb9a3dd;
          emissive = 0x3b2c5a;
        } else if (colorByDegree && validation.atomsInfo[atom.id]) {
          color = DEGREE_HEX[validation.atomsInfo[atom.id].degree];
        } else if (parentSet && parentSet.has(atom.id)) {
          color = 0x4b4867;
        }
      }

      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: 0.35,
        roughness: isCarbon ? 0.36 : 0.25,
        metalness: 0.08,
      });

      const mesh = new THREE.Mesh(isCarbon ? cGeo : hGeo, mat);
      mesh.position.copy(pos);
      mesh.userData = isCarbon
        ? { type: 'atom', id: atom.id, label: `Karbon ${atom.id}` }
        : { type: 'hydrogen', id: atom.id, label: `Hidrogen (terikat pada ${atom.parentCarbonId})` };
      atomGroup.add(mesh);
      clickableMeshes.push(mesh);

      if (isCarbon && selectedAtomId === atom.id) {
        const haloGeo = new THREE.SphereGeometry(0.51, 24, 18);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xb9a3dd,
          transparent: true,
          opacity: 0.28,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(pos);
        atomGroup.add(halo);
      }
    }

    // Helper to create a cylinder between two points
    const createCylinder = (
      start: THREE.Vector3,
      end: THREE.Vector3,
      radius: number,
      color: number,
      emissive = 0x000000
    ) => {
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      const geo = new THREE.CylinderGeometry(radius, radius, len, 16);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: 0.3,
        roughness: 0.35,
      });
      const cyl = new THREE.Mesh(geo, mat);
      cyl.position.copy(start).add(end).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      return cyl;
    };

    // Create bonds
    for (const bond of molecule3D.bonds) {
      const p1 = atomPosMap.get(bond.from);
      const p2 = atomPosMap.get(bond.to);
      if (!p1 || !p2) continue;

      const isSelected = selectedBondId === bond.id;
      const isMultiple = bond.order === 2 || bond.order === 3;
      const shouldHighlight = isSelected || (highlightMultipleBonds && isMultiple);

      let bondColor = bond.isCH ? 0xd5d8e2 : 0x8b89a3;
      let emissive = 0x000000;
      if (bond.order === 'aromatic') {
        bondColor = 0x7c6aa6;
      }
      if (shouldHighlight) {
        bondColor = bond.order === 3 ? 0xe07a5f : bond.order === 2 ? 0x6c9bd2 : 0xb9a3dd;
        emissive = 0x262040;
      }

      const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
      const refUp = Math.abs(dir.z) < 0.85 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
      const perp = new THREE.Vector3().crossVectors(dir, refUp).normalize();

      if (bond.order === 1) {
        const radius = bond.isCH ? 0.065 : 0.095;
        const cyl = createCylinder(p1, p2, radius, bondColor, emissive);
        if (!bond.isCH) {
          cyl.userData = { type: 'bond', id: bond.id, label: `Ikatan Tunggal (${bond.from}–${bond.to})` };
          clickableMeshes.push(cyl);
        }
        bondGroup.add(cyl);
      } else if (bond.order === 2) {
        const offset = perp.clone().multiplyScalar(0.11);
        for (const sign of [-1, 1]) {
          const s = p1.clone().addScaledVector(offset, sign);
          const e = p2.clone().addScaledVector(offset, sign);
          const cyl = createCylinder(s, e, 0.075, bondColor, emissive);
          cyl.userData = { type: 'bond', id: bond.id, label: `Ikatan Rangkap Dua (${bond.from}=${bond.to})` };
          clickableMeshes.push(cyl);
          bondGroup.add(cyl);
        }
      } else if (bond.order === 3) {
        const offset = perp.clone().multiplyScalar(0.14);
        for (const sign of [-1, 0, 1]) {
          const s = p1.clone().addScaledVector(offset, sign);
          const e = p2.clone().addScaledVector(offset, sign);
          const cyl = createCylinder(s, e, 0.06, bondColor, emissive);
          cyl.userData = { type: 'bond', id: bond.id, label: `Ikatan Rangkap Tiga (${bond.from}≡${bond.to})` };
          clickableMeshes.push(cyl);
          bondGroup.add(cyl);
        }
      } else if (bond.order === 'aromatic') {
        const cyl = createCylinder(p1, p2, 0.09, bondColor, emissive);
        cyl.userData = { type: 'bond', id: bond.id, label: `Ikatan Aromatik (${bond.from}–${bond.to})` };
        clickableMeshes.push(cyl);
        bondGroup.add(cyl);
      }
    }

    // For aromatic benzene ring, add inner delocalized π-electron torus ring
    if (validation.isAromatic && graph.atoms.length === 6) {
      const ringGeo = new THREE.TorusGeometry(0.95, 0.045, 16, 48);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xb9a3dd,
        emissive: 0x5c468f,
        emissiveIntensity: 0.3,
        roughness: 0.3,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      bondGroup.add(ringMesh);
    }

    // Raycaster for hover and click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 5) return; // Dragging camera, not clicking

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.type === 'atom' && onSelectAtom) {
          onSelectAtom(data.id);
        } else if (data.type === 'bond' && onSelectBond) {
          onSelectBond(data.id);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const label = hits[0].object.userData.label as string | undefined;
        setHoveredInfo(label ?? null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredInfo(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, [
    molecule3D,
    validation,
    graph.atoms.length,
    selectedAtomId,
    selectedBondId,
    highlightMultipleBonds,
    colorByDegree,
    parentChainIds,
    onSelectAtom,
    onSelectBond,
  ]);

  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(initialCamPos.current);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleZoom = (factor: number) => {
    if (cameraRef.current && controlsRef.current) {
      const dir = cameraRef.current.position.clone().sub(controlsRef.current.target);
      dir.multiplyScalar(factor);
      if (dir.length() >= 2.5 && dir.length() <= 18) {
        cameraRef.current.position.copy(controlsRef.current.target).add(dir);
        controlsRef.current.update();
      }
    }
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#343348]/10 bg-[#FFFCF6]">
      <div ref={containerRef} className={`w-full ${heightClass}`} />

      {/* Top-left legend & status */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-medium text-[#343348] shadow-sm border border-[#343348]/10">
          <span className="w-2.5 h-2.5 rounded-full bg-[#3B3A4F]" /> Karbon (C)
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-medium text-[#343348] shadow-sm border border-[#343348]/10">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F4F5F8] border border-[#343348]/25" /> Hidrogen (H)
        </span>
        {showLabels && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E9DDF8]/90 px-2.5 py-1 text-xs font-medium text-[#343348]">
            <Eye className="w-3 h-3" /> Model Bola-dan-Tongkat 3D
          </span>
        )}
      </div>

      {/* Hover tooltip */}
      {hoveredInfo && (
        <div className="absolute bottom-3 left-3 rounded-xl bg-[#343348]/90 text-white px-3 py-1.5 text-xs font-medium pointer-events-none shadow-md">
          {hoveredInfo}
        </div>
      )}

      {/* Camera controls */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleZoom(0.82)}
          title="Perbesar (Zoom In)"
          className="p-2 rounded-xl bg-white/90 hover:bg-[#DCEBFA] text-[#343348] shadow-sm border border-[#343348]/10 transition cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(1.22)}
          title="Perkecil (Zoom Out)"
          className="p-2 rounded-xl bg-white/90 hover:bg-[#DCEBFA] text-[#343348] shadow-sm border border-[#343348]/10 transition cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetCamera}
          title="Reset Kamera 3D"
          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/90 hover:bg-[#E9DDF8] text-[#343348] text-xs font-semibold shadow-sm border border-[#343348]/10 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div className="absolute bottom-3 right-3 text-[11px] text-[#343348]/60 bg-white/80 backdrop-blur px-2.5 py-1 rounded-full pointer-events-none">
        Seret: Putar · Gulir: Zoom · Klik kanan: Geser
      </div>
    </div>
  );
};
