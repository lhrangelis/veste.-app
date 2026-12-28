import {ImageManipulator,SaveFormat} from 'expo-image-manipulator'
import {decode} from 'jpeg-js'
import {toByteArray} from 'base64-js'
import model from '../../assets/model.json'
import {recognize} from '../domain/vision'
import type {ImagePickerAsset} from 'expo-image-picker'

export async function analyze(asset:ImagePickerAsset){
 const size=asset.width>asset.height?{width:544}:{height:544}
 const ctx=ImageManipulator.manipulate(asset.uri)
 const img=await ctx.resize(size).renderAsync()
 const saved=await img.saveAsync({format:SaveFormat.JPEG,compress:.78,base64:true})
 if(!saved.base64)throw Error('Sem imagem')
 const photo='data:image/jpeg;base64,'+saved.base64
 try{
  const mini=await ImageManipulator.manipulate(img).resize(asset.width>asset.height?{width:112}:{height:112}).renderAsync()
  const buffer=await mini.saveAsync({format:SaveFormat.JPEG,base64:true})
  const {data,width,height}=decode(toByteArray(buffer.base64!),{useTArray:true})
  return {photo,guess:recognize(data,width,height,model)}
 }catch{return {photo,guess:null}}
}
