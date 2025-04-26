import React, { useState, useContext } from 'react';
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
import { ref, onValue } from 'firebase/database';
import { database } from '../firebaseConfig';
import { UserContext } from './_layout'; // Updated import

export default function ViewBookings() {
  const { email } = useContext(UserContext); // Get email from context
  const [courses, setCourses] = useState({});
  const [bookedClasses, setBookedClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCourses = () => {
    setLoading(true);
    if (!database) {
      console.error('Firebase database is undefined');
      setError('Firebase database not initialized.');
      setLoading(false);
      return;
    }
    try {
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
    } catch (error) {
      console.error('Error in fetchCourses:', error);
      setError(`Failed to load courses: ${error.message}`);
      setLoading(false);
    }
  };

  const fetchBookedClasses = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Error', 'Email is not set. Please restart the app and enter a valid email.');
      return;
    }

    setLoading(true);
    if (!database) {
      console.error('Firebase database is undefined');
      setError('Firebase database not initialized.');
      setLoading(false);
      return;
    }
    try {
      const bookingsRef = ref(database, '/bookings');
      onValue(
        bookingsRef,
        snapshot => {
          const bookingData = snapshot.val();
          console.log('Fetched bookings:', bookingData);
          if (bookingData) {
            const bookingList = Object.keys(bookingData)
              .map(key => ({
                id: key,
                ...bookingData[key],
              }))
              .filter(booking => booking.userEmail === email);
            setBookedClasses(bookingList);
          } else {
            setBookedClasses([]);
            setError('No bookings found in the database.');
          }
          setLoading(false);
        },
        error => {
          console.error('Error fetching bookings:', error);
          setError(`Failed to load bookings: ${error.message}`);
          setLoading(false);
        }
      );
    } catch (error) {
      console.error('Error in fetchBookedClasses:', error);
      setError(`Failed to load bookings: ${error.message}`);
      setLoading(false);
    }
  };

  const renderBookedClass = ({ item }) => {
    const course = courses[String(item.courseId)] || {};
    return (
      <View style={styles.item}>
        <Text style={styles.itemText}>Date: {item.date || 'N/A'}</Text>
        <Text style={styles.itemText}>Teacher: {item.teacher || 'N/A'}</Text>
        <Text style={styles.itemText}>Day: {course.day || 'N/A'}</Text>
        <Text style={styles.itemText}>Time: {course.time || 'N/A'}</Text>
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
            fetchBookedClasses();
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
        <Text style={styles.title}>Your Booked Classes</Text>
        <Text style={styles.subtitle}>Viewing bookings for: {email || 'Not set'}</Text>
        {loading && <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#2196F3' }]}
          onPress={() => {
            fetchCourses();
            fetchBookedClasses();
          }}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Load Bookings'}</Text>
        </TouchableOpacity>
        {bookedClasses.length === 0 && !loading && (
          <Text style={styles.noDataText}>No booked classes found.</Text>
        )}
        <FlatList
          data={bookedClasses}
          renderItem={renderBookedClass}
          keyExtractor={item => item.id}
          style={styles.list}
        />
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