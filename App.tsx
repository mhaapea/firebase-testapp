import { StatusBar } from 'expo-status-bar';
import { Text, View, TextInput, Button, Pressable} from 'react-native';
import { 
  firestore,
  collection,
  doc,
  addDoc,
  serverTimestamp,
  deleteDoc,
  MESSAGES,
  query,
  orderBy,
  getDocs,
  onSnapshot
 } from './firebase/config';
import { useState, useEffect } from 'react';
import styles from './styles';


export default function App() {
  const [newMessage, setNewMessage] = useState<string>('')
  const [messages, setMessages] = useState<{id: string, text:string}[]>([])

  useEffect(() => {
    const colRef = collection(firestore, MESSAGES)
    const qr = query(colRef, orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(qr, (snap) => {
      const rows = snap.docs.map((d) => {
        const data = d.data() as any
        const text = data.text ?? 'Not given'
        const created = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt ?? null
        // const created = data.createdAt.toDate()
        const day = new Date(created).getDate()
        const month = new Date(created).getMonth()
        return {
          id: d.id,
          text: day + '/' + month + ' | ' + text
        }
      })

      setMessages(rows)

    }, (err) => {
      console.error("OnSnapshot error", err)
    })
  
    return () => {
      unsub()
    }
  }, [])
  
  const handleSend = async ():Promise<void> => {
    if (!newMessage.trim()) return
    
    try {
      const colRef = collection(firestore,MESSAGES)
      await addDoc (colRef, {
        text: newMessage,
        createdAt: serverTimestamp()
      })
      setNewMessage('')
    } catch(err) {
      console.error("Failed to save message to Firebase", err)
    }
  }

  const handleDelete = async(id: string):Promise<void> => {

    try {
      await deleteDoc(doc(firestore, MESSAGES, id))
    } catch(err) {
      console.error("Failed to delete item from database", err)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ostoslista</Text>
      <View style={styles.row}>
        <TextInput
         style = {styles.input}
         placeholder = 'Lisää listaan'
         value={newMessage}
         onChangeText={setNewMessage}
        />
        <Button title ="LISÄÄ" onPress={handleSend} />
      </View>
      <Text style={styles.description}>Paina esinettä poistaaksesi sen</Text>
        {messages.map((message, index) => (
          <Pressable key = {message.id} onPress={() => handleDelete(message.id)}>
          <Text key={index} style={styles.text}>{message.text}</Text>
          </Pressable>
        ))}
        <StatusBar style="auto" />
    </View>
  );
}