import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Button, Image } from 'react-native';
import * as Location from 'expo-location';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function App(){
  const [coords, setCoords] = useState(null);
  const [photo, setPhoto] = useState(null);
  const cameraRef = useRef(null);
  const [camPerm, requestCamPerm] = useCameraPermissions();

  useEffect(()=>{ (async()=>{
      let { status } = await Location.requestForegroundPermissionsAsync();
      if(status === 'granted'){
        const loc = await Location.getCurrentPositionAsync({});
        setCoords(loc.coords);
      }
  })(); }, []);

  async function snap(){
    if(!camPerm?.granted){ await requestCamPerm(); }
    if(!cameraRef.current) return;
    const pic = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: true });
    setPhoto(pic);
  }

  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', gap:12, padding: 16 }}>
      <Text>Axis HR — Selfie + GPS Attendance</Text>
      <Text>Location: {coords ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}` : 'طلب إذن الموقع...'}</Text>
      <View style={{ width:300, height:300, borderRadius:16, overflow:'hidden', backgroundColor:'#111' }}>
        <CameraView ref={cameraRef} facing="front" style={{ flex:1 }} />
      </View>
      <Button title="التقاط سيلفي" onPress={snap} />
      {photo && <Image source={{ uri: photo.uri }} style={{ width: 120, height: 120, borderRadius: 60 }} />}
    </View>
  );
}
