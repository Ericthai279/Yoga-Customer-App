import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { ref, onValue, push } from 'firebase/database';
import { database } from '../firebaseConfig';
import { UserContext } from './_layout'; // Updated import

export default function BookClasses() {
  const { email } = useContext(UserContext); // Get email from context
  const [instances, setInstances] = useState([]);
  const [courses, setCourses] = useState({});
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!database) {
      setError('Firebase database not initialized.');
      return;
    }
    fetchCourses();
    fetchInstances();
  }, []);

  const fetchCourses = () => {
    setLoading(true);
    const coursesRef = ref(database, '/Course');
    onValue(
      coursesRef,
      snapshot => {
        const courseData = snapshot.val();
        console.log('Fetched courses:', courseData);
        if (courseData) {
          setCourses(courseData);
        } else {
          setCourses({});
          setError('No courses found in the database.');
        }
        setLoading(false);
      },
      error => {
        console.error('Error fetching courses:', error);
        setError(`Failed to load courses: ${error.message}`);
        setLoading(false);
      }
    );
  };

  const fetchInstances = () => {
    setLoading(true);
    const instancesRef = ref(database, '/Instance');
    onValue(
      instancesRef,
      snapshot => {
        const instanceData = snapshot.val();
        console.log('Fetched instances:', instanceData);
        if (instanceData) {
          const instanceList = Object.keys(instanceData).map(key => ({
            id: key,
            ...instanceData[key],
          }));
          setInstances(instanceList);
        } else {
          setInstances([]);
          setError('No instances found in the database.');
        }
        setLoading(false);
      },
      error => {
        console.error('Error fetching instances:', error);
        setError(`Failed to load instances: ${error.message}`);
        setLoading(false);
      }
    );
  };

  const addToCart = instance => {
    if (cart.some(item => item.id === instance.id)) {
      Alert.alert('Info', 'This class is already in your cart.');
      return;
    }
    setCart([...cart, instance]);
    Alert.alert('Added to Cart', `Class on ${instance.date} added.`);
  };

  const removeFromCart = instanceId => {
    setCart(cart.filter(item => item.id !== instanceId));
    Alert.alert('Removed', 'Class removed from cart.');
  };

  const submitCart = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Error', 'Email is not set. Please restart the app and enter a valid email.');
      return;
    }
    if (cart.length === 0) {
      Alert.alert('Error', 'Your cart is empty.');
      return;
    }

    setLoading(true);
    try {
      const bookingsRef = ref(database, '/bookings');
      for (const instance of cart) {
        await push(bookingsRef, {
          userEmail: email,
          instanceId: instance.id,
          courseId: instance.courseId,
          date: instance.date,
          teacher: instance.teacher,
          bookedAt: new Date().toISOString(),
        });
      }
      setCart([]);
      Alert.alert('Success', 'Bookings submitted successfully.');
    } catch (error) {
      console.error('Error submitting bookings:', error);
      setError(`Failed to submit bookings: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const renderInstance = ({ item }) => {
    const course = courses[item.courseId] || {};
    return (
      <View style={styles.item}>
        <Text style={styles.itemText}>Date: {item.date || 'N/A'}</Text>
        <Text style={styles.itemText}>Teacher: {item.teacher || 'N/A'}</Text>
        <Text style={styles.itemText}>Day: {course.day || 'N/A'}</Text>
        <Text style={styles.itemText}>Time: {course.time || 'N/A'}</Text>
        <Text style={styles.itemText}>Type: {course.type || 'N/A'}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => addToCart(item)}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderCartItem = ({ item }) => {
    const course = courses[item.courseId] || {};
    return (
      <View style={styles.item}>
        <Text style={styles.itemText}>Date: {item.date || 'N/A'}</Text>
        <Text style={styles.itemText}>Teacher: {item.teacher || 'N/A'}</Text>
        <Text style={styles.itemText}>Day: {course.day || 'N/A'}</Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#FF4444' }]}
          onPress={() => removeFromCart(item.id)}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#2196F3' }]}
          onPress={() => {
            setError(null);
            fetchCourses();
            fetchInstances();
          }}
        >
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Book Classes</Text>
        <Text style={styles.subtitle}>Booking as: {email || 'Not set'}</Text>
        {loading && <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />}
        <Text style={styles.subtitle}>Available Classes</Text>
        {instances.length === 0 && !loading && (
          <Text style={styles.noDataText}>No classes available.</Text>
        )}
        <FlatList
          data={instances}
          renderItem={renderInstance}
          keyExtractor={item => item.id}
          style={styles.list}
        />
        <Text style={styles.subtitle}>Cart ({cart.length})</Text>
        {cart.length === 0 && (
          <Text style={styles.noDataText}>Your cart is empty.</Text>
        )}
        <FlatList
          data={cart}
          renderItem={renderCartItem}
          keyExtractor={item => item.id}
          style={styles.list}
        />
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#FF9800' }]}
          onPress={submitCart}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Submitting...' : 'Submit Cart'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  innerContainer: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
    color: '#555',
  },
  item: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginVertical: 5,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  itemText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  list: {
    marginBottom: 20,
  },
  loader: {
    marginVertical: 10,
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    marginVertical: 20,
  },
  noDataText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginVertical: 20,
  },
});