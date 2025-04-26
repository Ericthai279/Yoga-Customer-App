// app/list-classes.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { ref, onValue } from 'firebase/database';
import RNPickerSelect from 'react-native-picker-select';
import { database } from '../firebaseConfig';

export default function ListClasses() {
  const [instances, setInstances] = useState([]);
  const [originalInstances, setOriginalInstances] = useState([]);
  const [courses, setCourses] = useState({});
  const [searchDay, setSearchDay] = useState('');
  const [searchTime, setSearchTime] = useState('');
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
    const coursesRef = ref(database, '/Course'); // Updated path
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
    const instancesRef = ref(database, '/Instance'); // Updated path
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
          setOriginalInstances(instanceList);
        } else {
          setInstances([]);
          setOriginalInstances([]);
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

  const filterInstances = () => {
    let filtered = [...originalInstances];
    if (searchDay) {
      filtered = filtered.filter(instance => courses[instance.courseId]?.day === searchDay);
    }
    if (searchTime) {
      filtered = filtered.filter(instance => courses[instance.courseId]?.time.includes(searchTime));
    }
    setInstances(filtered);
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
        <Text style={styles.title}>List Available Classes</Text>
        {loading && <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />}
        <RNPickerSelect
          onValueChange={value => setSearchDay(value)}
          items={[
            { label: 'Any', value: '' },
            { label: 'Monday', value: 'Monday' },
            { label: 'Tuesday', value: 'Tuesday' },
            { label: 'Wednesday', value: 'Wednesday' },
            { label: 'Thursday', value: 'Thursday' },
            { label: 'Friday', value: 'Friday' },
            { label: 'Saturday', value: 'Saturday' },
            { label: 'Sunday', value: 'Sunday' },
          ]}
          style={pickerSelectStyles}
          placeholder={{ label: 'Select Day', value: '' }}
          disabled={loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Enter time (e.g., 10:00)"
          value={searchTime}
          onChangeText={setSearchTime}
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#2196F3' }]}
          onPress={filterInstances}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Search'}</Text>
        </TouchableOpacity>
        {instances.length === 0 && !loading && (
          <Text style={styles.noDataText}>No classes available.</Text>
        )}
        <FlatList
          data={instances}
          renderItem={renderInstance}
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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginVertical: 10,
    borderRadius: 8,
    fontSize: 16,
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

const pickerSelectStyles = {
  inputIOS: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    marginVertical: 10,
    borderRadius: 8,
    fontSize: 16,
  },
  inputAndroid: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    marginVertical: 10,
    borderRadius: 8,
    fontSize: 16,
  },
};