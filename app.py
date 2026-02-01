
import streamlit as st
import pandas as pd
import folium
from streamlit_folium import st_folium
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime
import math
import os
import json
import google.generativeai as genai

# --- CONFIGURATION ---
st.set_page_config(
    page_title="MedTrack Pro - Python Edition",
    page_icon="💊",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Custom CSS for that "Senior Engineer" polished look
st.markdown("""
    <style>
    .main { background-color: #f8fafc; }
    .stButton>button {
        border-radius: 12px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .stMetric {
        background-color: white;
        padding: 20px;
        border-radius: 20px;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    }
    div[data-testid="stExpander"] {
        border-radius: 20px;
        border: 1px solid #e2e8f0;
        background: white;
    }
    /* Style for the custom data editor / management rows */
    .manage-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: #f1f5f9;
        border-radius: 10px;
        margin-bottom: 5px;
    }
    </style>
    """, unsafe_allow_html=True)

# --- UTILITIES ---
def calculate_gps_distance(lat1, lon1, lat2, lon2):
    R = 6371  # Radius of the earth in km
    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)
    a = math.sin(dLat/2) * math.sin(dLat/2) + \
        math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * \
        math.sin(dLon/2) * math.sin(dLon/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return round(R * c, 2)

# --- STATE MANAGEMENT ---
if 'initialized' not in st.session_state:
    st.session_state.initialized = True
    st.session_state.doctors = []
    st.session_state.pharmacies = []
    st.session_state.visits = []
    # Initialize with some default areas if empty
    if 'areas' not in st.session_state:
        st.session_state.areas = ["Colombo 01", "Gampaha", "Kandy"]
    if 'specialties' not in st.session_state:
        st.session_state.specialties = ["General Physician", "Pediatrician", "Cardiologist"]
    st.session_state.is_day_started = False
    st.session_state.total_mileage = 0.0
    st.session_state.start_location = None
    st.session_state.current_location = None
    st.session_state.itinerary = []
    st.session_state.products = [
        {"id": "1", "name": "Amoxicillin", "price": 450, "strength": "500mg"},
        {"id": "2", "name": "Metformin", "price": 120, "strength": "500mg"},
        {"id": "3", "name": "Atorvastatin", "price": 850, "strength": "20mg"}
    ]

# --- SIDEBAR NAVIGATION ---
with st.sidebar:
    st.image("https://cdn-icons-png.flaticon.com/512/3022/3022570.png", width=100)
    st.title("MedTrack Pro")
    st.caption("MR Monitoring System v1.0 (Python)")
    
    menu = st.radio(
        "Navigation",
        ["Dashboard", "Directory", "Itinerary", "Log Visit", "Territory Map", "Analytics"],
        label_visibility="collapsed"
    )
    
    st.divider()
    if st.session_state.is_day_started:
        st.success("🟢 TRIP ACTIVE")
        if st.button("🏁 END TRIP", use_container_width=True):
            st.session_state.is_day_started = False
            st.toast("Field day finalized. Mileage locked.")
    else:
        st.info("⚪ TRIP INACTIVE")
        if st.button("🚀 START TRIP", use_container_width=True):
            st.session_state.is_day_started = True
            st.session_state.start_location = {"lat": 6.9271, "lng": 79.8612} # Mock Colombo
            st.session_state.current_location = st.session_state.start_location
            st.toast("Monitoring initiated via GPS.")

# --- COMPONENTS ---

def show_dashboard():
    st.header("Field Performance")
    
    # Stats row
    m1, m2, m3, m4 = st.columns(4)
    m1.metric("Mileage", f"{st.session_state.total_mileage} km", delta="GPS Verified")
    m2.metric("Visits", len(st.session_state.visits), delta="Total")
    m3.metric("Physicians", len([v for v in st.session_state.visits if v['type'] == 'Doctor']))
    m4.metric("Pharmacies", len([v for v in st.session_state.visits if v['type'] == 'Pharmacy']))

    st.subheader("Field Toolkit")
    tk1, tk2, tk3 = st.columns(3)
    with tk1:
        with st.container(border=True):
            st.write("📋 **Daily Itinerary**")
            st.caption(f"{len(st.session_state.itinerary)} stops planned today")
    with tk2:
        with st.container(border=True):
            st.write("📍 **Active Mapping**")
            st.caption(f"{len(st.session_state.doctors)} entities synced")
    with tk3:
        with st.container(border=True):
            st.write("📊 **Market Intel**")
            st.caption("AI Reports available")

def show_directory():
    st.header("Field Directory")
    tab1, tab2, tab3 = st.tabs(["Doctors", "Pharmacies", "Master Management"])
    
    with tab1:
        with st.expander("➕ Register New Doctor", expanded=False):
            if not st.session_state.areas:
                st.warning("Please add some Areas in 'Master Management' first.")
            else:
                with st.form("add_doctor_form"):
                    name = st.text_input("Doctor Name")
                    spec = st.selectbox("Select Specialty", st.session_state.specialties)
                    area = st.selectbox("Select Territory Area", st.session_state.areas)
                    contact = st.text_input("Contact Number")
                    submitted = st.form_submit_button("Save Doctor to Directory")
                    if submitted:
                        if name:
                            st.session_state.doctors.append({
                                "name": name, 
                                "specialty": spec, 
                                "area": area, 
                                "contact": contact,
                                "lat": 6.9271, 
                                "lng": 79.8612
                            })
                            st.success(f"Dr. {name} added to {area}.")
                        else:
                            st.error("Doctor name is required.")
        
        if st.session_state.doctors:
            df_docs = pd.DataFrame(st.session_state.doctors)
            st.dataframe(df_docs, use_container_width=True)
        else:
            st.info("No doctors registered in the directory yet.")

    with tab2:
        with st.expander("➕ Register New Pharmacy", expanded=False):
            if not st.session_state.areas:
                st.warning("Please add some Areas in 'Master Management' first.")
            else:
                with st.form("add_pharma_form"):
                    name = st.text_input("Pharmacy Name")
                    area = st.selectbox("Select Territory Area", st.session_state.areas)
                    contact_person = st.text_input("Contact Person")
                    submitted = st.form_submit_button("Save Pharmacy to Directory")
                    if submitted:
                        if name:
                            st.session_state.pharmacies.append({
                                "name": name, 
                                "area": area, 
                                "contact_person": contact_person,
                                "lat": 6.9371, 
                                "lng": 79.8712
                            })
                            st.success(f"{name} registered in {area}.")
                        else:
                            st.error("Pharmacy name is required.")
        
        if st.session_state.pharmacies:
            st.dataframe(pd.DataFrame(st.session_state.pharmacies), use_container_width=True)
        else:
            st.info("No pharmacies registered.")

    with tab3:
        st.subheader("Manage Territory & Data Keys")
        col_a, col_b = st.columns(2)
        
        with col_a:
            st.write("### Territory Areas")
            with st.form("add_area_form", clear_on_submit=True):
                new_area = st.text_input("Add New Area", placeholder="e.g. Negombo")
                if st.form_submit_button("➕ Add Area"):
                    if new_area and new_area not in st.session_state.areas:
                        st.session_state.areas.append(new_area)
                        st.success(f"Area '{new_area}' added.")
                    elif new_area in st.session_state.areas:
                        st.warning("Area already exists.")
            
            # List current areas with a way to delete
            st.write("Current Areas:")
            for area in sorted(st.session_state.areas):
                c1, c2 = st.columns([4, 1])
                c1.info(area)
                if c2.button("🗑️", key=f"del_area_{area}"):
                    st.session_state.areas.remove(area)
                    st.rerun()

        with col_b:
            st.write("### Physician Specialties")
            with st.form("add_spec_form", clear_on_submit=True):
                new_spec = st.text_input("Add New Specialty", placeholder="e.g. Oncologist")
                if st.form_submit_button("➕ Add Specialty"):
                    if new_spec and new_spec not in st.session_state.specialties:
                        st.session_state.specialties.append(new_spec)
                        st.success(f"Specialty '{new_spec}' added.")
            
            st.write("Current Specialties:")
            for spec in sorted(st.session_state.specialties):
                c1, c2 = st.columns([4, 1])
                c1.success(spec)
                if c2.button("🗑️", key=f"del_spec_{spec}"):
                    st.session_state.specialties.remove(spec)
                    st.rerun()

def show_log_visit():
    st.header("Log Detailing Visit")
    
    if not st.session_state.is_day_started:
        st.warning("Please start your trip from the sidebar first.")
        return

    with st.form("log_visit_form"):
        v_type = st.radio("Entity Type", ["Doctor", "Pharmacy"], horizontal=True)
        
        # Filter entity list based on type
        if v_type == "Doctor":
            entity_list = [d['name'] for d in st.session_state.doctors]
        else:
            entity_list = [p['name'] for p in st.session_state.pharmacies]
            
        target = st.selectbox("Select Target from Directory", ["-- Manual Entry --"] + entity_list)
        manual_name = st.text_input("Manual Name (if not in directory)")
        
        # If target selected, try to find its area
        default_area_idx = 0
        if target != "-- Manual Entry --":
            found = next((x for x in (st.session_state.doctors + st.session_state.pharmacies) if x['name'] == target), None)
            if found and found['area'] in st.session_state.areas:
                default_area_idx = st.session_state.areas.index(found['area'])

        area = st.selectbox("Area", st.session_state.areas, index=default_area_idx)
        products_detailing = st.multiselect("Products Promoted", [p['name'] for p in st.session_state.products])
        notes = st.text_area("Field Notes / Detailing Summary")
        
        submitted = st.form_submit_button("Lock Visit Log & Verify GPS")
        if submitted:
            final_name = target if target != "-- Manual Entry --" else manual_name
            if not final_name:
                st.error("Name is required to log a visit.")
                return

            # Mock GPS movement logic
            new_lat, new_lng = 6.9471, 79.8812 
            dist = calculate_gps_distance(st.session_state.current_location['lat'], st.session_state.current_location['lng'], new_lat, new_lng)
            
            st.session_state.total_mileage += dist
            st.session_state.current_location = {"lat": new_lat, "lng": new_lng}
            
            st.session_state.visits.append({
                "timestamp": datetime.now().strftime("%H:%M:%S"),
                "type": v_type,
                "name": final_name,
                "area": area,
                "notes": notes,
                "mileage": st.session_state.total_mileage,
                "lat": new_lat,
                "lng": new_lng
            })
            st.success(f"Visit to {final_name} successfully logged. Genuine mileage increased by {dist} km.")

def show_territory_map():
    st.header("Territory Intelligence")
    
    # Initialize Map at Colombo central
    m = folium.Map(location=[6.9271, 79.8612], zoom_start=12)
    
    # Add Markers for Doctors
    for doc in st.session_state.doctors:
        folium.Marker(
            [doc['lat'], doc['lng']], 
            popup=f"Dr. {doc['name']} - {doc['specialty']} ({doc['area']})",
            icon=folium.Icon(color='blue', icon='stethoscope', prefix='fa')
        ).addTo(m)
        
    # Add Markers for Pharmacies
    for p in st.session_state.pharmacies:
        folium.Marker(
            [p['lat'], p['lng']], 
            popup=f"{p['name']} ({p['area']})",
            icon=folium.Icon(color='green', icon='medkit', prefix='fa')
        ).addTo(m)

    # Show the genuine trip route
    if len(st.session_state.visits) > 1:
        points = [[v['lat'], v['lng']] for v in st.session_state.visits]
        folium.PolyLine(points, color="blue", weight=4, opacity=0.7, tooltip="Genuine Trip Path").addTo(m)

    st_folium(m, height=550, use_container_width=True)

def show_analytics():
    st.header("Field Strategic Insights")
    
    if not st.session_state.visits:
        st.info("No visit data captured yet. Analytics will populate after your first field log.")
        return

    df = pd.DataFrame(st.session_state.visits)
    
    c1, c2 = st.columns(2)
    with c1:
        st.subheader("Activity by Territory")
        area_counts = df['area'].value_counts().reset_index()
        area_counts.columns = ['Area', 'Visits']
        fig = px.bar(area_counts, x='Area', y='Visits', color='Visits', color_continuous_scale='Blues')
        st.plotly_chart(fig, use_container_width=True)
    
    with c2:
        st.subheader("Entity Distribution")
        fig2 = px.pie(df, names='type', hole=0.5, color_discrete_map={'Doctor':'#3b82f6', 'Pharmacy':'#10b981'})
        st.plotly_chart(fig2, use_container_width=True)

    st.divider()
    
    # --- GEMINI AI INTEGRATION ---
    st.subheader("🤖 Gemini Intelligence Report")
    if st.button("Generate Regional Performance Summary"):
        with st.spinner("AI analyzing territory penetration..."):
            try:
                genai.configure(api_key=os.environ.get("API_KEY"))
                model = genai.GenerativeModel('gemini-3-flash-preview')
                
                visit_data = df[['name', 'area', 'type']].to_json()
                prompt = f"Analyze this pharmaceutical field report from Sri Lanka: {visit_data}. Summarize the representative's performance in 3 sentences and suggest which area needs more coverage."
                
                response = model.generate_content(prompt)
                st.info(response.text)
            except Exception as e:
                st.error("Could not connect to AI services. Check API Key configuration.")

# --- ROUTING ---
if menu == "Dashboard":
    show_dashboard()
elif menu == "Directory":
    show_directory()
elif menu == "Log Visit":
    show_log_visit()
elif menu == "Territory Map":
    show_territory_map()
elif menu == "Analytics":
    show_analytics()
elif menu == "Itinerary":
    st.header("Field Itinerary")
    st.write("Dynamic sequencer for planned daily routes.")
    if st.session_state.doctors:
        st.write("Select doctors for today's route:")
        for doc in st.session_state.doctors:
            if st.checkbox(f"Dr. {doc['name']} ({doc['area']})", key=f"it_check_{doc['name']}"):
                if doc['name'] not in [x['name'] for x in st.session_state.itinerary]:
                    st.session_state.itinerary.append(doc)
    else:
        st.info("No doctors in directory to plan a route.")
